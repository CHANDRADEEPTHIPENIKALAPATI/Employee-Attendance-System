import React, { useState, useEffect } from "react";

function Home() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [message, setMessage] = useState("");

  // Employee
  const [history, setHistory] = useState([]);
  const [empSummary, setEmpSummary] = useState(null);

  // Manager
  const [todayStatus, setTodayStatus] = useState(null);
  const [allRecords, setAllRecords] = useState([]);

  // Manager filters
  const [filterEmployeeId, setFilterEmployeeId] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");

  const apiBase = "http://localhost:5000";

  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  // ---------- Small Button Styles ----------
  const smallBtn = {
    width: "180px",
    padding: "8px 12px",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    marginRight: "10px",
    marginTop: "8px",
    cursor: "pointer",
  };

  const wideSmallBtn = {
    ...smallBtn,
    width: "220px",
  };

  // very small logout button (fixed width so it’s not full-width)
  const tinyLogoutBtn = {
    width: "90px",
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "14px",
    backgroundColor: "#ab1b1bff",
    color: "white",
    border: "none",
    cursor: "pointer",
    fontWeight: "600",
    alignSelf: "flex-start",
  };

  // ---------- LOGOUT ----------
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  // ---------- EMPLOYEE ----------
  const handleCheckIn = async () => {
    setMessage("");
    try {
      const res = await fetch(`${apiBase}/api/attendance/checkin`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setMessage(data.message);
      loadMySummary();
      loadMyHistory();
    } catch {
      setMessage("Error during check-in");
    }
  };

  const handleCheckOut = async () => {
    setMessage("");
    try {
      const res = await fetch(`${apiBase}/api/attendance/checkout`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setMessage(
        `${data.message} ${
          data.attendance ? "| Total Hours: " + data.attendance.totalHours : ""
        }`
      );
      loadMySummary();
      loadMyHistory();
    } catch {
      setMessage("Error during check-out");
    }
  };

  const loadMyHistory = async () => {
    try {
      const res = await fetch(`${apiBase}/api/attendance/my-history`, {
        method: "GET",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setHistory(data.records || []);
    } catch {
      setMessage("Error loading history");
    }
  };

  const loadMySummary = async () => {
    try {
      const res = await fetch(`${apiBase}/api/attendance/my-summary`, {
        method: "GET",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setEmpSummary(data);
    } catch {
      setMessage("Error loading summary");
    }
  };

  // ---------- MANAGER ----------
  const loadTodayStatus = async () => {
    try {
      const res = await fetch(`${apiBase}/api/attendance/today-status`, {
        method: "GET",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setTodayStatus(data);
    } catch {
      setMessage("Error loading today status");
    }
  };

  const loadAllAttendance = async () => {
    try {
      const params = new URLSearchParams();
      if (filterEmployeeId) params.append("employeeId", filterEmployeeId);
      if (filterStatus) params.append("status", filterStatus);
      if (filterStartDate) params.append("startDate", filterStartDate);
      if (filterEndDate) params.append("endDate", filterEndDate);

      const res = await fetch(
        `${apiBase}/api/attendance/all?${params.toString()}`,
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      );

      const data = await res.json();
      setAllRecords(data.records || []);
    } catch {
      setMessage("Error loading attendance");
    }
  };

  const exportCsv = async () => {
    try {
      const params = new URLSearchParams();
      if (filterStartDate) params.append("startDate", filterStartDate);
      if (filterEndDate) params.append("endDate", filterEndDate);

      const res = await fetch(
        `${apiBase}/api/attendance/export?${params.toString()}`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        setMessage("Failed to export CSV");
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "attendance.csv";
      a.click();
      window.URL.revokeObjectURL(url);
      setMessage("CSV downloaded");
    } catch {
      setMessage("Error exporting CSV");
    }
  };

  // ---------- INITIAL LOAD ----------
  useEffect(() => {
    if (user.role === "employee") {
      loadMySummary();
      loadMyHistory();
    } else {
      loadTodayStatus();
      loadAllAttendance();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user || !token) return <p>Please login again.</p>;

  return (
    <div style={{ minHeight: "100vh", padding: "30px 10px", backgroundColor: "#1e2a38",color: "white" }}>      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* HEADER */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <div>
            <h2>Employee Attendance System</h2>
            <p>
              Welcome, <strong>{user.name}</strong> (
              {user.role.toUpperCase()}) |{" "}
              <strong>{user.employeeId}</strong>
            </p>
          </div>

          <button style={tinyLogoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>

        {message && <p style={{ color: "green" }}>{message}</p>}

        {/* ================= EMPLOYEE UI ================= */}
        {user.role === "employee" && (
          <>
            <h3
            style={{
    color: "#4db8ff",          
    fontWeight: "700",
    fontSize: "24px",
    marginTop: "20px",
    marginBottom: "12px",
  }}
>Employee Dashboard</h3>

            {/* Summary Cards */}
            <div
              style={{
                display: "flex",
                gap: "10px",
                marginBottom: "15px",
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  flex: 1,
                  background: "#26a977ff",
                  padding: "10px",
                  borderRadius: "8px",
                  minWidth: "150px",
                }}
              >
                <h4>Present</h4>
                <p>{empSummary?.present}</p>
              </div>
              <div
                style={{
                  flex: 1,
                  background: "#80b32eff",
                  padding: "10px",
                  borderRadius: "8px",
                  minWidth: "150px",
                }}
              >
                <h4>Late</h4>
                <p>{empSummary?.late}</p>
              </div>
              <div
                style={{
                  flex: 1,
                  background: "#8a6f18ff",
                  padding: "10px",
                  borderRadius: "8px",
                  minWidth: "150px",
                }}
              >
                <h4>Half-day</h4>
                <p>{empSummary?.halfDay}</p>
              </div>
              <div
                style={{
                  flex: 1,
                  background: "#673ea6ff",
                  padding: "10px",
                  borderRadius: "8px",
                  minWidth: "150px",
                }}
              >
                <h4>Total Hours</h4>
                <p>{empSummary?.totalHours}</p>
              </div>
            </div>

            {/* Buttons */}
            <button
              className="btn-primary"
              style={smallBtn}
              onClick={handleCheckIn}
            >
              Check In
            </button>

            <button
              className="btn-secondary"
              style={smallBtn}
              onClick={handleCheckOut}
            >
              Check Out
            </button>

            <h3>My Attendance History</h3>

            <div style={{ margin: "15px 0" }}>
              <button
                className="btn-secondary"
                style={smallBtn}
                onClick={loadMyHistory}
              >
                Refresh History
              </button>
            </div>

            {history.length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Status</th>
                    <th>Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((rec) => (
                    <tr key={rec._id}>
                      <td>{new Date(rec.date).toLocaleDateString()}</td>
                      <td>
                        {rec.checkInTime
                          ? new Date(rec.checkInTime).toLocaleTimeString(
                              [],
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )
                          : "-"}
                      </td>
                      <td>
                        {rec.checkOutTime
                          ? new Date(rec.checkOutTime).toLocaleTimeString(
                              [],
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )
                          : "-"}
                      </td>
                      <td>{rec.status}</td>
                      <td>{rec.totalHours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {/* ================= MANAGER UI ================= */}
        {user.role === "manager" && (
          <>
            <h3 style={{
    color: "#4db8ff",          // same accent color
    fontWeight: "700",
    fontSize: "24px",
    marginTop: "20px",
    marginBottom: "12px",
  }}
>Manager Dashboard</h3>

            {todayStatus && (
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginBottom: "20px",
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    background: "#26a977ff",
                    minWidth: "150px",
                  }}
                >
                  <h4>Total Employees</h4>
                  <p>{todayStatus.totalEmployees}</p>
                </div>
                <div
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    background: "#80b32eff",
                    minWidth: "150px",
                  }}
                >
                  <h4>Present</h4>
                  <p>{todayStatus.present}</p>
                </div>
                <div
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    background: "#8a6f18ff",
                    minWidth: "150px",
                  }}
                >
                  <h4>Late</h4>
                  <p>{todayStatus.late}</p>
                </div>
                <div
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    background: "#673ea6ff",
                    minWidth: "150px",
                  }}
                >
                  <h4>Absent</h4>
                  <p>{todayStatus.absent}</p>
                </div>
              </div>
            )}

            <h4>Filters</h4>
            <div
              style={{
                display: "flex",
                gap: "10px",
                marginBottom: "20px",
                flexWrap: "wrap",
              }}
            >
              <input
                style={{ flex: 1, minWidth: "140px" }}
                type="text"
                placeholder="Employee ID"
                value={filterEmployeeId}
                onChange={(e) => setFilterEmployeeId(e.target.value)}
              />
              <select
                style={{ flex: 1, minWidth: "140px" }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="present">Present</option>
                <option value="late">Late</option>
                <option value="half-day">Half-day</option>
                <option value="absent">Absent</option>
              </select>

              <input
                style={{ flex: 1, minWidth: "140px" }}
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
              />
              <input
                style={{ flex: 1, minWidth: "140px" }}
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
              />
            </div>

            <button
              className="btn-primary"
              style={wideSmallBtn}
              onClick={loadAllAttendance}
            >
              Apply Filters
            </button>
            <button
              className="btn-secondary"
              style={smallBtn}
              onClick={loadTodayStatus}
            >
              Refresh Today Status
            </button>
            <button
              className="btn-danger"
              style={smallBtn}
              onClick={exportCsv}
            >
              Export CSV
            </button>

            {allRecords.length > 0 && (
              <table style={{ marginTop: "20px" }}>
                <thead>
                  <tr>
                    <th>Emp ID</th>
                    <th>Name</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {allRecords.map((r) => (
                    <tr key={r._id}>
                      <td>{r.user?.employeeId}</td>
                      <td>{r.user?.name}</td>
                      <td>{new Date(r.date).toLocaleDateString()}</td>
                      <td>{r.status}</td>
                      <td>{r.totalHours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Home;
