import React, { useState } from "react";

function Register({ goToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("employee");
  const [employeeId, setEmployeeId] = useState("");
  const [department, setDepartment] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const apiBase = "http://localhost:5000";

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Password and Confirm Password do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${apiBase}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          employeeId,
          department,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Registration failed");
      } else {
        setMessage("Registration successful! Please login.");
        setTimeout(() => {
          goToLogin();
        }, 800);
      }
    } catch (err) {
      setMessage("Server error during registration");
    } finally {
      setLoading(false);
    }
  };

  const card = {
    width: "480px",
    maxWidth: "95%",
    backgroundColor: "#111827",
    padding: "28px",
    borderRadius: "16px",
    boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
    color: "white",
  };

  const label = {
    fontSize: "14px",
    marginBottom: "4px",
    color: "#d1d5db",
  };

  const input = {
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    backgroundColor: "#0f172a",
    border: "1px solid #4b5563",
    borderRadius: "8px",
    color: "white",
  };

  const btnGreen = {
    width: "100%",
    padding: "10px",
    borderRadius: "999px",
    backgroundColor: "#22c55e",
    border: "none",
    color: "white",
    fontWeight: "600",
    cursor: loading ? "wait" : "pointer",
    marginTop: "8px",
  };

  const linkBtn = {
    marginTop: "14px",
    background: "none",
    border: "none",
    color: "#93c5fd",
    cursor: "pointer",
    fontSize: "14px",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#1e2a38", // same dark bg
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
      }}
    >
      <div style={card}>
        <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
          Employee / Manager Registration
        </h2>

        {message && (
          <p
            style={{
              backgroundColor: "#fee2e2",
              padding: "10px",
              borderRadius: "8px",
              color: "#7f1d1d",
              marginBottom: "14px",
              fontSize: "14px",
            }}
          >
            {message}
          </p>
        )}

        <form onSubmit={handleRegister}>
          <label style={label}>Name</label>
          <input
            style={input}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Deepthi"
          />

          <label style={label}>Email</label>
          <input
            style={input}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="employee@example.com"
          />

          <label style={label}>Password</label>
          <input
            style={input}
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <label style={label}>Confirm Password</label>
          <input
            style={input}
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <label style={label}>Role</label>
          <select
            style={input}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="employee">Employee</option>
            <option value="manager">Manager</option>
          </select>

          <label style={label}>Employee ID</label>
          <input
            style={input}
            type="text"
            required
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            placeholder="EMP001 / MGR001"
          />

          <label style={label}>Department</label>
          <input
            style={input}
            type="text"
            required
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="IT / HR / Finance"
          />

          <button type="submit" style={btnGreen} disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <button type="button" style={linkBtn} onClick={goToLogin}>
          Already have an account? Login
        </button>
      </div>
    </div>
  );
}

export default Register;
