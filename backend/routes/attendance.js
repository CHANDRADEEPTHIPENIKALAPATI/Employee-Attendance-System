const express = require("express");
const Attendance = require("../models/Attendance");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

// middleware: allow only manager
const requireManager = (req, res, next) => {
  if (req.user.role !== "manager") {
    return res.status(403).json({ message: "Access denied. Manager only." });
  }
  next();
};

// helper: get start of today
const getTodayStart = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/* ===========================================
    EMPLOYEE: CHECK IN 
   =========================================== */
router.post("/checkin", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const today = getTodayStart();

    let attendance = await Attendance.findOne({ user: userId, date: today });

    if (attendance && attendance.checkInTime) {
      return res.status(400).json({ message: "Already checked in today" });
    }

    const now = new Date();

    // late after 9:15 AM
    const lateThreshold = new Date();
    lateThreshold.setHours(9, 15, 0, 0);
    const status = now > lateThreshold ? "late" : "present";

    if (!attendance) {
      attendance = await Attendance.create({
        user: userId,
        date: today,
        checkInTime: now,
        status,
      });
    } else {
      attendance.checkInTime = now;
      attendance.status = status;
      await attendance.save();
    }

    res.json({
      message: "Check-in successful",
      attendance,
    });
  } catch (error) {
    console.error("Check-in error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===========================================
    EMPLOYEE: CHECK OUT
   =========================================== */
router.post("/checkout", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const today = getTodayStart();

    let attendance = await Attendance.findOne({ user: userId, date: today });

    if (!attendance || !attendance.checkInTime) {
      return res.status(400).json({ message: "You have not checked in today" });
    }

    if (attendance.checkOutTime) {
      return res.status(400).json({ message: "Already checked out today" });
    }

    const now = new Date();
    attendance.checkOutTime = now;

    // Calculate total hours
    const diffMs = now - new Date(attendance.checkInTime);
    attendance.totalHours = Number((diffMs / (1000 * 60 * 60)).toFixed(2));

    await attendance.save();

    res.json({
      message: "Check-out successful",
      attendance,
    });
  } catch (error) {
    console.error("Check-out error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===========================================
    EMPLOYEE: MY HISTORY
   =========================================== */
router.get("/my-history", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const records = await Attendance.find({ user: userId }).sort({ date: -1 });

    res.json({
      count: records.length,
      records,
    });
  } catch (error) {
    console.error("My history error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===========================================
    EMPLOYEE: MONTHLY SUMMARY
   =========================================== */
router.get("/my-summary", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    endDate.setHours(23, 59, 59, 999);

    const records = await Attendance.find({
      user: userId,
      date: { $gte: startDate, $lte: endDate },
    });

    let present = 0,
      late = 0,
      halfDay = 0,
      absent = 0,
      totalHours = 0;

    records.forEach((r) => {
      if (r.status === "present") present++;
      if (r.status === "late") late++;
      if (r.status === "half-day") halfDay++;
      if (r.status === "absent") absent++;
      totalHours += r.totalHours || 0;
    });

    res.json({
      month,
      year,
      totalRecords: records.length,
      present,
      late,
      halfDay,
      absent,
      totalHours: Number(totalHours.toFixed(2)),
    });
  } catch (error) {
    console.error("My summary error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===========================================
    MANAGER: GET ALL ATTENDANCE
   =========================================== */
router.get("/all", auth, requireManager, async (req, res) => {
  try {
    const { employeeId, status, startDate, endDate } = req.query;

    const query = {};

    if (employeeId) {
      const user = await User.findOne({ employeeId });
      if (!user) {
        return res.json({ count: 0, records: [] });
      }
      query.user = user._id;
    }

    if (status) query.status = status;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const records = await Attendance.find(query)
      .populate("user", "name email employeeId department")
      .sort({ date: -1 });

    res.json({
      count: records.length,
      records,
    });
  } catch (error) {
    console.error("Manager all attendance error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===========================================
    MANAGER: TODAY STATUS
   =========================================== */
router.get("/today-status", auth, requireManager, async (req, res) => {
  try {
    const todayStart = getTodayStart();
    const todayEnd = new Date(todayStart);
    todayEnd.setHours(23, 59, 59, 999);

    const employees = await User.find({ role: "employee" });

    const todayRecords = await Attendance.find({
      date: { $gte: todayStart, $lte: todayEnd },
    });

    let present = 0,
      late = 0,
      halfDay = 0;

    todayRecords.forEach((r) => {
      if (r.status === "present") present++;
      if (r.status === "late") late++;
      if (r.status === "half-day") halfDay++;
    });

    const totalEmployees = employees.length;
    const absent = totalEmployees - todayRecords.length;

    res.json({
      date: todayStart,
      totalEmployees,
      present,
      late,
      halfDay,
      absent,
    });
  } catch (error) {
    console.error("Today status error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===========================================
    MANAGER: EXPORT CSV
   =========================================== */
router.get("/export", auth, requireManager, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = {};

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const records = await Attendance.find(query)
      .populate("user", "name email employeeId department")
      .sort({ date: -1 });

    const rows = [];
    rows.push(
      "EmployeeID,Name,Email,Department,Date,CheckIn,CheckOut,Status,TotalHours"
    );

    records.forEach((r) => {
      const u = r.user || {};
      const dateStr = r.date ? r.date.toISOString() : "";
      const inStr = r.checkInTime ? r.checkInTime.toISOString() : "";
      const outStr = r.checkOutTime ? r.checkOutTime.toISOString() : "";

      rows.push(
        `${u.employeeId || ""},${u.name || ""},${u.email || ""},${u.department || ""},${dateStr},${inStr},${outStr},${r.status || ""},${r.totalHours || 0}`
      );
    });

    const csv = rows.join("\n");

    res.header("Content-Type", "text/csv");
    res.attachment("attendance.csv");
    return res.send(csv);
  } catch (error) {
    console.error("Export CSV error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
