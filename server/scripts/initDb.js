require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const initializeDb = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Check if admin user exists
    const adminExists = await User.findOne({ email: 'admin@example.com' });

    if (!adminExists) {
      // Create admin user
      await User.create({
        name: 'Admin',
        email: 'admin@example.com',
        password: 'admin123', // Change this in production
        role: 'admin'
      });

      console.log('Admin user created successfully');
    } else {
      console.log('Admin user already exists');
    }

    // Create some staff users
    const staffEmails = ['staff1@example.com', 'staff2@example.com'];

    for (const email of staffEmails) {
      const staffExists = await User.findOne({ email });

      if (!staffExists) {
        await User.create({
          name: `Staff ${staffEmails.indexOf(email) + 1}`,
          email,
          password: 'staff123', // Change this in production
          role: 'staff'
        });

        console.log(`Staff user ${email} created successfully`);
      } else {
        console.log(`Staff user ${email} already exists`);
      }
    }

    console.log('Database initialization completed');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
};

initializeDb();