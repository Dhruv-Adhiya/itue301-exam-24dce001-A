const NodeCache = require("node-cache");
const Doctor = require("../models/Doctor");

const doctorCache = new NodeCache({ stdTTL: 60 });
const DOCTORS_CACHE_KEY = "doctors:all";

const getDoctors = async (req, res, next) => {
  try {
    const cached = doctorCache.get(DOCTORS_CACHE_KEY);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        data: cached,
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    doctorCache.set(DOCTORS_CACHE_KEY, doctors);
    res.set("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      data: doctors,
    });
  } catch (err) {
    next(err);
  }
};

const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    doctorCache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDoctors, toggleDoctorAvailability };
