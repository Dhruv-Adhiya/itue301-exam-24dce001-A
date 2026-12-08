import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";

const STATUS_OPTIONS = [
  "All",
  "booked",
  "checked-in",
  "in-consultation",
  "completed",
  "cancelled",
];

const VISIT_TYPE_OPTIONS = ["All", "in-person", "video"];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    let active = true;

    async function loadAppointments() {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest("/appointments/my", {}, token);
        if (!active) return;
        setAppointments(res.data || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          return;
        }
        setError("Unable to load your appointments. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAppointments();
    return () => {
      active = false;
    };
  }, [token, logout]);

  const handleCancel = async (appointmentNo) => {
    setCancelError("");
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await apiRequest(
        `/appointments/${target._id}/cancel`,
        { method: "PATCH" },
        token
      );
      const updated = res.data;
      setAppointments((prev) =>
        prev.map((a) => (a._id === updated._id ? updated : a))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setCancelError(err.message || "Unable to cancel appointment.");
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === "All" || a.status === statusFilter) &&
      (typeFilter === "All" || a.visitType === typeFilter)
  );

  return (
    <section className="panel">
      <h1>My Appointments</h1>

      <div className="filters-row">
        <label>
          Status
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label>
          Visit Type
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      {cancelError && <p className="alert alert-error">{cancelError}</p>}

      {loading && <p>Loading appointments...</p>}
      {!loading && error && <p className="alert alert-error">{error}</p>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <p>No appointments match the selected filters.</p>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="cards-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || "Doctor"}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
