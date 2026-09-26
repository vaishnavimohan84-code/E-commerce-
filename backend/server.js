const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const { requireDatabase } = require("./middleware/dbMiddleware");

dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", requireDatabase);

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));

app.get("/", (req, res) => {
  res.send("E-Commerce Shopping Portal API is running...");
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const PORT = parseInt(process.env.PORT, 10) || 5000;

const startServer = (port, attempt = 0, maxAttempts = 10) => {
  try {
    const server = app.listen(port, () => console.log(`Server running on port ${port}`));

    server.on("error", (err) => {
      if (err && err.code === "EADDRINUSE" && attempt < maxAttempts) {
        console.warn(`Port ${port} in use, trying ${port + 1}...`);
        setTimeout(() => startServer(port + 1, attempt + 1, maxAttempts), 1000);
      } else {
        console.error("Server error:", err);
        process.exit(1);
      }
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    if (attempt < maxAttempts) setTimeout(() => startServer(port + 1, attempt + 1, maxAttempts), 1000);
    else process.exit(1);
  }
};

startServer(PORT);
