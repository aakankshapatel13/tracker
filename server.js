require("dotenv").config();
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// Core middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/routine", require("./routes/routineRoutes"));

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Auth API is running" });
});

// Global error handler (must be last regular middleware)
// Call next(err) in routes/controllers to reach here.
app.use((err, req, res, next) => {
  console.error(err);

  const status = err.status || 500;
  const message = err.message || "Something went wrong";

  res.status(status).json({ message });
});

const PORT = process.env.PORT || 5000;

// Connect to DB, then start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
});

