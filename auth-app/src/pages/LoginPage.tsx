import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../auth/auth.store";
import type { ApiError } from "../api/types";
import { useToast } from "../components/ToastProvider";
import { validateEmail, validatePassword } from "../lib/validation";

type LoginFieldErrors = {
  email?: string;
  password?: string;
};

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginAndLoadProfile = useAuthStore(
    (state) => state.loginAndLoadProfile,
  );
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});

  function validateForm(): boolean {
    const nextErrors: LoginFieldErrors = {};

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError) {
      nextErrors.email = emailError;
    }
    if (passwordError) {
      nextErrors.password = passwordError;
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault();
    setError(null);

    if (!validateForm()) {
      showToast("error", "Please fix highlighted fields");
      return;
    }

    setLoading(true);

    try {
      await loginAndLoadProfile(email, password);
      showToast("success", "Login successful");
      const next =
        (location.state as { next?: string } | null)?.next ?? "/profile";
      navigate(next, { replace: true });
    } catch (submitError) {
      const apiError = submitError as ApiError;
      const message = apiError.message || "Login failed";
      setError(message);
      showToast("error", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <h2>Login</h2>
      <p>Use your email and password to continue.</p>

      <form onSubmit={handleSubmit} className="form-grid">
        <label>
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setFieldErrors((current) => ({ ...current, email: undefined }));
            }}
            autoComplete="email"
            className={fieldErrors.email ? "input-invalid" : ""}
            aria-invalid={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email ? (
            <span className="field-error">{fieldErrors.email}</span>
          ) : null}
        </label>

        <label>
          Password
          <input
            required
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setFieldErrors((current) => ({
                ...current,
                password: undefined,
              }));
            }}
            autoComplete="current-password"
            className={fieldErrors.password ? "input-invalid" : ""}
            aria-invalid={Boolean(fieldErrors.password)}
          />
          {fieldErrors.password ? (
            <span className="field-error">{fieldErrors.password}</span>
          ) : null}
        </label>

        {error ? <div className="error-box">{error}</div> : null}

        <button disabled={loading} type="submit">
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="auth-actions">
        <Link to="/forgot-password">Forgot password?</Link>
      </div>
    </div>
  );
}
