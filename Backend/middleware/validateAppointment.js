const mongoose = require("mongoose");

const ALLOWED_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

const ALLOWED_VISIT_TYPES = ["in-person", "video"];

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (
    typeof doctorId !== "string" ||
    !mongoose.isValidObjectId(doctorId) ||
    !/^[0-9a-fA-F]{24}$/.test(doctorId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid doctorId is required",
    });
  }

  if (typeof date !== "string" || !date.trim()) {
    return res.status(400).json({
      success: false,
      message: "Valid appointment date is required",
    });
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment date",
    });
  }

  const normalizedDate = new Date(
    Date.UTC(
      parsedDate.getUTCFullYear(),
      parsedDate.getUTCMonth(),
      parsedDate.getUTCDate()
    )
  );

  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  if (normalizedDate < todayUtc) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past",
    });
  }

  if (!timeSlot || !ALLOWED_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Invalid or missing timeSlot",
    });
  }

  const resolvedVisitType = visitType === undefined ? "in-person" : visitType;
  if (!ALLOWED_VISIT_TYPES.includes(resolvedVisitType)) {
    return res.status(400).json({
      success: false,
      message: "visitType must be in-person or video",
    });
  }

  req.validatedAppointment = {
    doctorId,
    date: normalizedDate,
    timeSlot,
    visitType: resolvedVisitType,
  };

  next();
};
