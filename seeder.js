const dotenv = require("dotenv");
const connectDB = require("./config/db");
const Product = require("./models/Product");
const User = require("./models/User");
const products = require("./data/products");

dotenv.config();
connectDB();

const importData = async () => {
  try {
    await Product.deleteMany();

    await Product.insertMany(products);

    const adminExists = await User.findOne({ email: "admin@shop.com" });
    if (!adminExists) {
      await User.create({
        name: "Admin",
        email: "admin@shop.com",
        password: "admin123",
        role: "admin",
      });
    }

    console.log("Data imported successfully!");
    console.log("Admin login -> email: admin@shop.com | password: admin123");
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Product.deleteMany();
    console.log("Data destroyed!");
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === "-d") {
  destroyData();
} else {
  importData();
}
