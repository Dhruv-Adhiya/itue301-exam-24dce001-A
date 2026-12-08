import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, token, role, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          MediSlot
        </Link>

        <nav className="navbar-links">
          {token ? (
            <>
              <Link to="/book">Book Appointment</Link>
              <Link to="/my-appointments">My Appointments</Link>
              {role === "doctor" && <Link to="/doctor">Doctor Panel</Link>}
              <span className="navbar-user">
                {user?.name || "User"} ({role})
              </span>
              <button type="button" className="btn btn-outline" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/">Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
