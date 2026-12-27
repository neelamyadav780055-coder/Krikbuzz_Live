require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password || password.length < 8) {
      throw new Error(
        "Please set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (minimum 8 characters) in .env"
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    let admin = await User.findOne({ email });

    if (admin) {
      admin.name = name;
      admin.password = hashedPassword;
      admin.role = "admin";
      await admin.save();
      console.log("Existing user promoted to admin.");
    } else {
      admin = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "admin"
      });
      console.log("Admin account created successfully.");
    }

  } catch (error) {
    console.error("Admin setup failed:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

createAdmin();