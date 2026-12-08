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

## Frontend Lazy Loading Bundle Size Comparison

| Build State | Main JS Bundle | Gzip Size | Separate `DoctorPanel` Chunk |
|---|---:|---:|---:|
| Before (`DoctorPanel` static import) | `269.42 kB` (`index-CPOvJWY_.js`) | `85.21 kB` | None |
| After (`React.lazy` + `Suspense`) | `271.08 kB` (`index-C2w0mVrp.js`) | `85.87 kB` | `0.30 kB` (`DoctorPanel-CoXlRaAL.js`, gzip `0.22 kB`) |

`DoctorPanel` is emitted as its own chunk (`DoctorPanel-CoXlRaAL.js`); because the component itself is tiny (`0.30 kB`) and Vite includes dynamic-import chunk loading code in the main entry, the main bundle increased slightly (`+1.66 kB` raw).
