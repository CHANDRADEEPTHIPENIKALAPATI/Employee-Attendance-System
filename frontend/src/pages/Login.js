import React, { useState } from "react";

function Login({ goToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const apiBase = "http://localhost:5000";

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Login failed");
      } else {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        window.location.reload();
      }
    } catch (err) {
      setMessage("Server error during login");
    } finally {
      setLoading(false);
    }
  };

  const card = {
    width: "420px",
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

  const btnBlue = {
    width: "100%",
    padding: "10px",
    borderRadius: "999px",
    backgroundColor: "#10a24dff",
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
        backgroundColor: "#1e2a38", 
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
      }}
    >
      <div style={card}>
        <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
          Employee Attendance Login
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

        <form onSubmit={handleLogin}>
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
            placeholder="Enter password"
          />

          <button type="submit" style={btnBlue} disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <button type="button" style={linkBtn} onClick={goToRegister}>
          Don&apos;t have an account? Register
        </button>
      </div>
    </div>
  );
}

export default Login;
