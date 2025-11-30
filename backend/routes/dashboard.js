const express = require("express");
const Attendance = require("../models/Attendance");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

// manager-only helper
const requireManager = (req, res, next) => {
  if (req.user.role !== "manager") {
    return res.status(403).json({ message: "Access denied. Manager only." });
  }
  next();
};

// EMPLOYEE DASHBOARD
router.get("/employee", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setHours(23, 59, 59, 999);

    const todayRecord = await Attendance.findOne({
      user: userId,
      date: { $gte: todayStart, $lte: todayEnd },
    });

    // last 7 days
    const last7 = new Date();
    last7.setDate(last7.getDate() - 6);
    last7.setHours(0, 0, 0, 0);

    const recentRecords = await Attendance.find({
      user: userId,
      date: { $gte: last7, $lte: todayEnd },
    }).sort({ date: -1 });

    // monthly summary (reuse logic idea from my-summary)
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);
    monthEnd.setHours(23, 59, 59, 999);

    const monthRecords = await Attendance.find({
      user: userId,
      date: { $gte: monthStart, $lte: monthEnd },
    });

    let present = 0,
      late = 0,
      halfDay = 0,
      totalHours = 0;

    monthRecords.forEach((r) => {
      if (r.status === "present") present++;
      if (r.status === "late") late++;
      if (r.status === "half-day") halfDay++;
      totalHours += r.totalHours || 0;
    });

    res.json({
      today: todayRecord,
      recent: recentRecords,
      monthlySummary: {
        month,
        year,
        present,
        late,
        halfDay,
        totalHours: Number(totalHours.toFixed(2)),
      },
    });
  } catch (error) {
    console.error("Employee dashboard error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// MANAGER DASHBOARD
router.get("/manager", auth, requireManager, async (req, res) => {
  try {
    const totalEmployees = await User.countDocuments({ role: "employee" });
    const totalManagers = await User.countDocuments({ role: "manager" });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setHours(23, 59, 59, 999);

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

    const absent = totalEmployees - todayRecords.length;

    // simple weekly trend: last 7 days count
    const last7 = new Date();
    last7.setDate(last7.getDate() - 6);
    last7.setHours(0, 0, 0, 0);

    const weekRecords = await Attendance.find({
      date: { $gte: last7, $lte: todayEnd },
    });

    res.json({
      totals: {
        totalEmployees,
        totalManagers,
      },
      today: {
        present,
        late,
        halfDay,
        absent,
      },
      weekRecordsCount: weekRecords.length,
    });
  } catch (error) {
    console.error("Manager dashboard error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
