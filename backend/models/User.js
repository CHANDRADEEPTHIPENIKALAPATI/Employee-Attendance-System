const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["employee", "manager"],
      default: "employee",
    },
    employeeId: {
      type: String,
      required: true,
      unique: true, // like EMP001
    },
    department: {
      type: String,
      default: "General",
    },
  },
  { timestamps: true } // adds createdAt, updatedAt
);

module.exports = mongoose.model("User", userSchema);
