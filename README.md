# MediSlot — Clinic Appointment Booking System

MediSlot is a full-stack clinic appointment booking system built with React (Vite), React Router, Node.js, Express, and MongoDB/Mongoose. Patients can register, sign in, browse doctors with live fee calculation, book time slots, filter their appointment history, and cancel bookings; doctors can toggle doctor availability and advance appointment statuses.

## Project Structure

- `Backend/` — Express REST API (`/api/v1`), Mongoose models, JWT auth, `node-cache`, and `EventEmitter` reminder listener
- `Frontend/` — React + Vite SPA with `AuthContext`, protected routing, and lazy-loaded `DoctorPanel`

## Backend Setup & Run (`Backend/`)

1. Navigate to the backend folder and install dependencies:

   ```bash
   cd Backend
   npm install
   ```

2. Create `Backend/.env` from `Backend/.env.example` and configure your values (see Environment Variables below).

3. Seed initial doctors and the doctor-role user (safe to re-run):

   ```bash
   node scripts/seedDoctors.js
   ```

4. Start the API server:

   ```bash
   npm start
   # or: node server.js
   # development auto-reload: npm run dev
   ```

## Frontend Setup & Run (`Frontend/`)

1. Navigate to the frontend folder and install dependencies:

   ```bash
   cd Frontend
   npm install
   ```

2. Create `Frontend/.env` from `Frontend/.env.example`:

   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```

3. Start the Vite development server or build for production:

   ```bash
   npm run dev
   npm run build
   ```

## MongoDB Setup & Environment Variables

Start a local MongoDB instance (default `mongodb://127.0.0.1:27017/medislot`) or supply a MongoDB Atlas connection string. Sample templates are provided in `.env.example`, `Backend/.env.example`, and `Frontend/.env.example` (never commit real `.env` files).

| Location | Variable | Purpose |
|---|---|---|
| `Backend/.env` | `PORT` | Express server port (default `5000`) |
| `Backend/.env` | `MONGO_URI` | MongoDB connection string |
| `Backend/.env` | `JWT_SECRET` | Secret key used to sign and verify 1-hour JWTs |
| `Backend/.env` | `SEED_DOCTOR_EMAIL` | Email for the seeded `doctor`-role user |
| `Backend/.env` | `SEED_DOCTOR_PASSWORD` | Password (bcrypt-hashed on seed) for the seeded doctor user |
| `Frontend/.env` | `VITE_API_URL` | Backend base URL (`http://localhost:5000/api/v1`) |

## API Overview (`/api/v1`)

All responses use `{ "success": true, "data": ... }` on success and `{ "success": false, "message": "..." }` on failure.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new patient (bcrypt hash, forced `patient` role) |
| `POST` | `/auth/login` | Public | Authenticate user and issue 1-hour JWT (`{ id, role }`) |
| `GET` | `/doctors` | Public | List doctors (60s `node-cache`, `X-Cache: MISS` / `HIT`) |
| `PATCH` | `/doctors/:id` | Doctor | Toggle doctor `isAvailable` and invalidate doctor cache |
| `POST` | `/appointments` | Patient | Book appointment (server fee & `appointmentNo`, `409` on clash, emits reminder event) |
| `GET` | `/appointments/my` | Patient | List logged-in patient's appointments (newest first, populated doctor) |
| `PATCH` | `/appointments/:id/cancel` | Patient (owner) | Cancel own `booked` appointment (returns populated updated doc) |
| `PATCH` | `/appointments/:id/status` | Doctor | Forward-only status transition (`booked → checked-in → in-consultation → completed`) |

## Richardson Maturity Model

**Level 2**

The API exposes distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include HATEOAS hypermedia links in JSON payloads, so it does not reach Level 3.

## Frontend Lazy Loading Bundle Size Comparison

| Build State | Main JS Bundle | Gzip Size | Separate `DoctorPanel` Chunk |
|---|---:|---:|---:|
| Before (`DoctorPanel` static import) | `269.42 kB` (`index-CPOvJWY_.js`) | `85.21 kB` | None |
| After (`React.lazy` + `Suspense`) | `271.08 kB` (`index-C2w0mVrp.js`) | `85.87 kB` | `0.30 kB` (`DoctorPanel-CoXlRaAL.js`, gzip `0.22 kB`) |

`DoctorPanel` is emitted as its own chunk (`DoctorPanel-CoXlRaAL.js`); because the component itself is tiny (`0.30 kB`) and Vite includes dynamic-import chunk loading code in the main entry, the main bundle increased slightly (`+1.66 kB` raw).

## Cache Timing Measurements (`GET /api/v1/doctors`)

| Request group | Run 1 | Run 2 | Run 3 | Average |
|---|---:|---:|---:|---:|
| MISS (ms) |  |  |  |  |
| HIT (ms) |  |  |  |  |

Cache HIT responses skip the MongoDB query and return the cached plain-object doctor list directly from process memory, lowering response latency compared to cache MISS requests.

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With three backend instances behind a load balancer, process-local `node-cache` causes each instance to hold stale or divergent doctor lists and miss invalidations from other instances, so caching must move to a shared store like Redis. Similarly, in-process `EventEmitter` events are only visible inside the instance that emitted them, requiring a shared message broker or queue (such as RabbitMQ, Kafka, or Redis Streams) for reliable reminder execution. Under concurrent booking requests across instances, an application-level read-then-insert slot check can suffer race conditions and double-book a slot unless enforced atomically in MongoDB (e.g., via a partial unique index on non-cancelled bookings or transactions). Moving cache, event coordination, and uniqueness guarantees into shared infrastructure keeps API instances stateless and horizontally scalable.

## Assumptions

- `User` and `Doctor` have no link field, so any user with role `doctor` may toggle any doctor's availability and advance any appointment status.
- Public registration (`/api/v1/auth/register`) only creates `patient` users; the seed script (`Backend/scripts/seedDoctors.js`) creates the initial `doctor`-role user using credentials from `Backend/.env`.
- `AppointmentCard` invokes `onCancel(appointmentNo)`; the parent page maps `appointmentNo` to the MongoDB `_id` for the cancel API request.
- Existing repository folders are capitalized (`Backend/` and `Frontend/`).
