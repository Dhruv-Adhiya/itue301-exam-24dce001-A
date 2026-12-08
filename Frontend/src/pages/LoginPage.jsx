import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { token, role, login } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleToggleMode = () => {
    setIsRegister((prev) => !prev);
    setError("");
    setInfo("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      if (isRegister) {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, phone, password }),
        });
        setIsRegister(false);
        setPassword("");
        setInfo("Registration successful. Please sign in.");
      } else {
        const res = await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        const { user, token: authToken } = res.data;
        login(user, authToken);
        navigate(user.role === "doctor" ? "/doctor" : "/book");
      }
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (token) {
    return (
      <section className="panel">
        <h1>Welcome to MediSlot</h1>
        <p>You are signed in as {role}.</p>
        <div className="actions-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate(role === "doctor" ? "/doctor" : "/book")}
          >
            Go to Dashboard
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="panel form-panel">
      <h1>{isRegister ? "Patient Registration" : "Sign In to MediSlot"}</h1>

      {info && <p className="alert alert-success">{info}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <form onSubmit={handleSubmit} className="form-stack">
        {isRegister && (
          <>
            <label>
              Full Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>

            <label>
              Phone (10 digits)
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                pattern="\d{10}"
                title="Enter a 10-digit phone number"
                required
              />
            </label>
          </>
        )}

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting
            ? "Please wait..."
            : isRegister
            ? "Create Account"
            : "Login"}
        </button>
      </form>

      <div className="toggle-row">
        <span>
          {isRegister ? "Already have an account?" : "New patient?"}
        </span>
        <button
          type="button"
          className="btn-link"
          onClick={handleToggleMode}
        >
          {isRegister ? "Sign in instead" : "Register here"}
        </button>
      </div>
    </section>
  );
}
