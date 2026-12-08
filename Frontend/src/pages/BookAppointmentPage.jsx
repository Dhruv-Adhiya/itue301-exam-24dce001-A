import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

function getTodayUTC() {
  return new Date().toISOString().slice(0, 10);
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState("");

  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(getTodayUTC);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState("in-person");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [bookedNo, setBookedNo] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorsError("");
      try {
        const res = await apiRequest("/doctors");
        if (!active) return;
        const list = res.data || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable);
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        setDoctorsError(err.message || "Unable to load doctors.");
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  const selectedDoctor = doctors.find((d) => d._id === doctorId);

  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setBookedNo("");
    setSubmitting(true);

    try {
      const res = await apiRequest(
        "/appointments",
        {
          method: "POST",
          body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
        },
        token
      );
      setBookedNo(res.data?.appointmentNo || "");
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setSubmitError(err.message || "Unable to book appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel form-panel">
      <h1>Book Appointment</h1>

      {loadingDoctors && <p>Loading doctors...</p>}
      {doctorsError && <p className="alert alert-error">{doctorsError}</p>}

      {bookedNo && (
        <p className="alert alert-success">
          Appointment booked! Reference number: <strong>{bookedNo}</strong>
        </p>
      )}
      {submitError && <p className="alert alert-error">{submitError}</p>}

      {!loadingDoctors && !doctorsError && (
        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Doctor
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              <option value="" disabled>
                Select a doctor
              </option>
              {doctors.map((doc) => (
                <option
                  key={doc._id}
                  value={doc._id}
                  disabled={!doc.isAvailable}
                >
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                  {!doc.isAvailable ? " (Unavailable)" : ""}
                </option>
              ))}
            </select>
          </label>

          <label>
            Date
            <input
              type="date"
              value={date}
              min={getTodayUTC()}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label>
            Time Slot
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="visit-fieldset">
            <legend>Visit Type</legend>
            <label className="radio-label">
              <input
                type="radio"
                name="visitType"
                value="in-person"
                checked={visitType === "in-person"}
                onChange={(e) => setVisitType(e.target.value)}
              />
              In-person
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="visitType"
                value="video"
                checked={visitType === "video"}
                onChange={(e) => setVisitType(e.target.value)}
              />
              Video (20% off)
            </label>
          </fieldset>

          <div className="fee-box">
            Payable Fee: <strong>₹{payableFee}</strong>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || !doctorId}
          >
            {submitting ? "Booking..." : "Confirm Booking"}
          </button>
        </form>
      )}
    </section>
  );
}
