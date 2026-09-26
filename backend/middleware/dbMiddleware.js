const mongoose = require("mongoose");

const requireDatabase = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "The database service is unavailable. Check the MongoDB connection and try again.",
    });
  }

  next();
};

module.exports = { requireDatabase };