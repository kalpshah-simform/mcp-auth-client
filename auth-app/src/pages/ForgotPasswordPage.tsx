import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/auth.api";
import type { ApiError } from "../api/types";
import { useToast } from "../components/ToastProvider";
import {
  validateEmail,
  validateOtp,
  validatePassword,
} from "../lib/validation";

type Step = "request-otp" | "verify-otp" | "reset-password";

type ForgotFieldErrors = {
  email?: string;
  otp?: string;
  newPassword?: string;
  confirmPassword?: string;
};

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [step, setStep] = useState<Step>("request-otp");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ForgotFieldErrors>({});

  function validateRequestOtp(): boolean {
    const nextErrors: ForgotFieldErrors = {};
    const emailError = validateEmail(email);

    if (emailError) {
      nextErrors.email = emailError;
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function validateVerifyOtp(): boolean {
    const nextErrors: ForgotFieldErrors = {};
    const otpError = validateOtp(otp);

    if (otpError) {
      nextErrors.otp = otpError;
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function validateResetPassword(): boolean {
    const nextErrors: ForgotFieldErrors = {};
    const passwordError = validatePassword(newPassword);

    if (passwordError) {
      nextErrors.newPassword = passwordError;
    }

    if (!confirmPassword.trim()) {
      nextErrors.confirmPassword = "Please confirm your password";
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function requestOtp(event: { preventDefault: () => void }) {
    event.preventDefault();

    if (!validateRequestOtp()) {
      showToast("error", "Please fix highlighted fields");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await authApi.forgotPassword(email);
      setMessage(response.message);
      setStep("verify-otp");
      showToast("success", response.message);
    } catch (requestError) {
      const messageText =
        (requestError as ApiError).message || "Unable to send OTP";
      setError(messageText);
      showToast("error", messageText);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(event: { preventDefault: () => void }) {
    event.preventDefault();

    if (!validateVerifyOtp()) {
      showToast("error", "Please fix highlighted fields");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await authApi.verifyOtp(email, otp);
      setResetToken(response.data.resetToken);
      setMessage(response.message);
      setStep("reset-password");
      showToast("success", response.message);
    } catch (verifyError) {
      const messageText = (verifyError as ApiError).message || "Invalid OTP";
      setError(messageText);
      showToast("error", messageText);
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(event: { preventDefault: () => void }) {
    event.preventDefault();

    if (!validateResetPassword()) {
      showToast("error", "Please fix highlighted fields");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await authApi.resetPassword(
        email,
        newPassword,
        resetToken,
      );
      setMessage(response.message);
      showToast("success", response.message);
      setTimeout(() => navigate("/login"), 900);
    } catch (resetError) {
      const messageText = (resetError as ApiError).message || "Reset failed";
      setError(messageText);
      showToast("error", messageText);
      if ((resetError as ApiError).status === 400) {
        setStep("request-otp");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <h2>Forgot Password</h2>
      <p>Complete OTP verification to reset your password.</p>

      {step === "request-otp" ? (
        <form onSubmit={requestOtp} className="form-grid">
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
          <button disabled={loading} type="submit">
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>
      ) : null}

      {step === "verify-otp" ? (
        <form onSubmit={verifyOtp} className="form-grid">
          <label>
            OTP
            <input
              required
              type="text"
              value={otp}
              onChange={(event) => {
                setOtp(event.target.value);
                setFieldErrors((current) => ({ ...current, otp: undefined }));
              }}
              placeholder="Enter OTP"
              className={fieldErrors.otp ? "input-invalid" : ""}
              aria-invalid={Boolean(fieldErrors.otp)}
            />
            {fieldErrors.otp ? (
              <span className="field-error">{fieldErrors.otp}</span>
            ) : null}
          </label>
          <button disabled={loading} type="submit">
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      ) : null}

      {step === "reset-password" ? (
        <form onSubmit={resetPassword} className="form-grid">
          <label>
            New Password
            <input
              required
              type="password"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
                setFieldErrors((current) => ({
                  ...current,
                  newPassword: undefined,
                  confirmPassword: undefined,
                }));
              }}
              autoComplete="new-password"
              className={fieldErrors.newPassword ? "input-invalid" : ""}
              aria-invalid={Boolean(fieldErrors.newPassword)}
            />
            {fieldErrors.newPassword ? (
              <span className="field-error">{fieldErrors.newPassword}</span>
            ) : null}
          </label>

          <label>
            Confirm Password
            <input
              required
              type="password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setFieldErrors((current) => ({
                  ...current,
                  confirmPassword: undefined,
                }));
              }}
              autoComplete="new-password"
              className={fieldErrors.confirmPassword ? "input-invalid" : ""}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
            />
            {fieldErrors.confirmPassword ? (
              <span className="field-error">{fieldErrors.confirmPassword}</span>
            ) : null}
          </label>
          <button disabled={loading} type="submit">
            {loading ? "Updating..." : "Reset Password"}
          </button>
        </form>
      ) : null}

      {message ? <div className="success-box">{message}</div> : null}
      {error ? <div className="error-box">{error}</div> : null}

      <div className="auth-actions">
        <Link to="/login">Back to login</Link>
      </div>
    </div>
  );
}
