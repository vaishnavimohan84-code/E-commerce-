const mongoose = require("mongoose");

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const isPlaceholderUri = (uri) => {
  return /<username>|<password>|your_copied_secret_here|cluster0\.mongodb\.net/i.test(uri);
};

const connectDB = async (opts = {}) => {
  let uri = process.env.MONGO_URI;
  if (!uri || isPlaceholderUri(uri)) {
    console.warn(
      "MONGO_URI is missing or appears to contain placeholders. Falling back to local MongoDB at mongodb://127.0.0.1:27017/ecommerce"
    );
    uri = "mongodb://127.0.0.1:27017/ecommerce";
  }

  const maxRetries = typeof opts.maxRetries === "number" ? opts.maxRetries : 5;
  const retryDelay = typeof opts.retryDelay === "number" ? opts.retryDelay : 5000; // ms

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      console.error(`MongoDB connection attempt ${attempt} failed: ${error.message}`);
      if (attempt < maxRetries) {
        console.log(`Retrying MongoDB connection in ${retryDelay / 1000}s...`);
        await sleep(retryDelay);
      } else {
        console.error(
          `Could not connect to MongoDB after ${maxRetries} attempts. Continuing without DB connection.`
        );
      }
    }
  }
};

module.exports = connectDB;
