const path = require("path");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const connectDB = require("../config/db");
const Doctor = require("../models/Doctor");
const User = require("../models/User");

const doctors = [
  {
    name: "Dr. Aarti Sharma",
    specialization: "General Physician",
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: "Dr. Rohan Mehta",
    specialization: "Dermatologist",
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: "Dr. Kavita Nair",
    specialization: "Cardiologist",
    consultationFee: 1200,
    isAvailable: false,
  },
];

const seed = async () => {
  try {
    const doctorEmail = process.env.SEED_DOCTOR_EMAIL;
    const doctorPassword = process.env.SEED_DOCTOR_PASSWORD;

    if (!doctorEmail || !doctorPassword) {
      throw new Error(
        "SEED_DOCTOR_EMAIL and SEED_DOCTOR_PASSWORD must be set in .env"
      );
    }

    await connectDB();

    let insertedDoctors = 0;
    for (const docData of doctors) {
      const existingDoctor = await Doctor.findOne({ name: docData.name });
      if (!existingDoctor) {
        await Doctor.create(docData);
        insertedDoctors += 1;
      }
    }

    const normalizedEmail = doctorEmail.trim().toLowerCase();
    let insertedUser = false;
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(doctorPassword, 10);
      await User.create({
        name: "Dr. Aarti Sharma",
        email: normalizedEmail,
        password: hashedPassword,
        phone: "9876543210",
        role: "doctor",
      });
      insertedUser = true;
    }

    const totalDoctors = await Doctor.countDocuments();
    const totalDoctorUsers = await User.countDocuments({ role: "doctor" });

    console.log(
      `Seed complete: inserted ${insertedDoctors} doctor(s) (total: ${totalDoctors}), ` +
        `inserted doctor user: ${insertedUser} (total doctor users: ${totalDoctorUsers})`
    );
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
