const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || 'System Administrator';

    if (!email || !password) {
      console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
      process.exit(1);
    }

    await connectDB();

    const normalizedEmail = email.toLowerCase().trim();
    const existingAdmin = await User.findOne({ email: normalizedEmail });

    if (existingAdmin) {
      console.log(`Admin account already exists: ${existingAdmin.email}`);
      await mongoose.connection.close();
      process.exit(0);
    }

    const admin = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: 'admin',
    });

    console.log(`Admin account created successfully: ${admin.email} (role: ${admin.role})`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin account:', error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
};

seedAdmin();
