import { useMemo, useState } from "react";
import { profileApi } from "../api/profile.api";
import type { ApiError } from "../api/types";
import { useAuthStore } from "../auth/auth.store";
import { useToast } from "../components/ToastProvider";
import { validateName } from "../lib/validation";

type ProfileFieldErrors = {
  firstName?: string;
  lastName?: string;
};

export function ProfilePage() {
  const { showToast } = useToast();
  const user = useAuthStore((state) => state.user);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);

  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});

  function validateForm(): boolean {
    const nextErrors: ProfileFieldErrors = {};

    const firstNameError = validateName(firstName, "First name");
    const lastNameError = validateName(lastName, "Last name");

    if (firstNameError) {
      nextErrors.firstName = firstNameError;
    }
    if (lastNameError) {
      nextErrors.lastName = lastNameError;
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  const fullName = useMemo(() => {
    if (!user) return "";
    const first = user.first_name || "";
    const last = user.last_name || "";
    return `${first} ${last}`.trim();
  }, [user]);

  async function handleUpdate(event: { preventDefault: () => void }) {
    event.preventDefault();

    if (!validateForm()) {
      showToast("error", "Please fix highlighted fields");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await profileApi.updateProfile(firstName, lastName);
      await refreshProfile();
      setMessage(response.message);
      showToast("success", response.message);
    } catch (updateError) {
      const messageText =
        (updateError as ApiError).message || "Unable to update profile";
      setError(messageText);
      showToast("error", messageText);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel">
      <h2>Profile</h2>

      <dl className="profile-grid">
        <div>
          <dt>Name</dt>
          <dd>{fullName || "N/A"}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{user?.email || "N/A"}</dd>
        </div>
      </dl>

      <h3>Update profile</h3>
      <form onSubmit={handleUpdate} className="form-grid">
        <label>
          First Name
          <input
            required
            type="text"
            value={firstName}
            onChange={(event) => {
              setFirstName(event.target.value);
              setFieldErrors((current) => ({
                ...current,
                firstName: undefined,
              }));
            }}
            className={fieldErrors.firstName ? "input-invalid" : ""}
            aria-invalid={Boolean(fieldErrors.firstName)}
          />
          {fieldErrors.firstName ? (
            <span className="field-error">{fieldErrors.firstName}</span>
          ) : null}
        </label>

        <label>
          Last Name
          <input
            required
            type="text"
            value={lastName}
            onChange={(event) => {
              setLastName(event.target.value);
              setFieldErrors((current) => ({
                ...current,
                lastName: undefined,
              }));
            }}
            className={fieldErrors.lastName ? "input-invalid" : ""}
            aria-invalid={Boolean(fieldErrors.lastName)}
          />
          {fieldErrors.lastName ? (
            <span className="field-error">{fieldErrors.lastName}</span>
          ) : null}
        </label>

        <button disabled={loading} type="submit">
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {message ? <div className="success-box">{message}</div> : null}
      {error ? <div className="error-box">{error}</div> : null}
    </section>
  );
}
