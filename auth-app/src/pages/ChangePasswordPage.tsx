import { useState } from "react";
import { authApi } from "../api/auth.api";
import type { ApiError } from "../api/types";
import { useToast } from "../components/ToastProvider";
import { validatePassword } from "../lib/validation";

type ChangePasswordFieldErrors = {
  oldPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

export function ChangePasswordPage() {
  const { showToast } = useToast();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ChangePasswordFieldErrors>({});

  function validateForm(): boolean {
    const nextErrors: ChangePasswordFieldErrors = {};

    const oldError = validatePassword(oldPassword);
    const newError = validatePassword(newPassword);

    if (oldError) {
      nextErrors.oldPassword = oldError;
    }
    if (newError) {
      nextErrors.newPassword = newError;
    }
    if (!confirmPassword.trim()) {
      nextErrors.confirmPassword = "Please confirm your password";
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault();

    if (!validateForm()) {
      showToast("error", "Please fix highlighted fields");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await authApi.changePassword(oldPassword, newPassword);
      setMessage(response.message);
      showToast("success", response.message);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFieldErrors({});
    } catch (submitError) {
      const messageText =
        (submitError as ApiError).message || "Unable to change password";
      setError(messageText);
      showToast("error", messageText);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel">
      <h2>Change Password</h2>
      <form onSubmit={handleSubmit} className="form-grid">
        <label>
          Current Password
          <input
            required
            type="password"
            value={oldPassword}
            onChange={(event) => {
              setOldPassword(event.target.value);
              setFieldErrors((current) => ({
                ...current,
                oldPassword: undefined,
              }));
            }}
            autoComplete="current-password"
            className={fieldErrors.oldPassword ? "input-invalid" : ""}
            aria-invalid={Boolean(fieldErrors.oldPassword)}
          />
          {fieldErrors.oldPassword ? (
            <span className="field-error">{fieldErrors.oldPassword}</span>
          ) : null}
        </label>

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
          Confirm New Password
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
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>

      {message ? <div className="success-box">{message}</div> : null}
      {error ? <div className="error-box">{error}</div> : null}
    </section>
  );
}
