const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();


// Test route
app.get("/", (req, res) => {
  res.send("Employee Attendance Backend Running 🚀");
});
// Routes
app.use("/api/auth", require("./routes/auth"));
// Start server
app.use("/api/attendance", require("./routes/attendance"));
app.use("/api/dashboard", require("./routes/dashboard"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server started on port ${PORT}`);
});
