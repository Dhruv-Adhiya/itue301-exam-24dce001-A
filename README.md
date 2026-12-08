# MediSlot — Clinic Appointment Booking System

A clinic appointment booking system built with React (Vite), Node.js, Express, and MongoDB/Mongoose.

## Project Structure

- `Backend/` — Express REST API (`/api/v1`) and Mongoose models
- `Frontend/` — React + Vite SPA

## Assumptions

- `User` and `Doctor` have no link field, so any user with role `doctor` may toggle any doctor's availability and advance any appointment status.
- Public registration (`/api/v1/auth/register`) only creates `patient` users; the seed script (`Backend/scripts/seedDoctors.js`) creates the initial `doctor`-role user using credentials from `Backend/.env`.
- `AppointmentCard` invokes `onCancel(appointmentNo)`; the parent page maps `appointmentNo` to the MongoDB `_id` for the cancel API request.
- Existing repository folders are capitalized (`Backend/` and `Frontend/`).
