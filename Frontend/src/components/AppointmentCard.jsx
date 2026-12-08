const STATUS_CLASS = {
  booked: "badge-booked",
  "checked-in": "badge-checked-in",
  "in-consultation": "badge-in-consultation",
  completed: "badge-completed",
  cancelled: "badge-cancelled",
};

function formatDateUTC(dateValue) {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue || "");
  const day = String(parsed.getUTCDate()).padStart(2, "0");
  const month = String(parsed.getUTCMonth() + 1).padStart(2, "0");
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="appointment-card">
      <div className="card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          {visitType === "video" && <span className="video-tag">VIDEO</span>}
        </div>
        <span className={`status-badge ${STATUS_CLASS[status] || ""}`}>
          {status}
        </span>
      </div>

      <div className="card-body">
        <p>
          <strong>Doctor:</strong> {doctorName}
        </p>
        <p>
          <strong>Date:</strong> {formatDateUTC(date)}
        </p>
        <p>
          <strong>Time Slot:</strong> {timeSlot}
        </p>
        <p>
          <strong>Visit Type:</strong> {visitType}
        </p>
        <p>
          <strong>Fee:</strong> ₹{fee}
        </p>
      </div>

      {status === "booked" && (
        <div className="card-footer">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
