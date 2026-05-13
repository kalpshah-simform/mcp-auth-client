export function validateEmail(value: string): string | null {
  if (!value.trim()) {
    return "Email is required";
  }

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  if (!isValid) {
    return "Enter a valid email address";
  }

  return null;
}

export function validatePassword(value: string): string | null {
  if (!value.trim()) {
    return "Password is required";
  }

  if (value.length < 8) {
    return "Password must be at least 8 characters";
  }

  return null;
}

export function validateOtp(value: string): string | null {
  if (!value.trim()) {
    return "OTP is required";
  }

  if (!/^\d{6}$/.test(value)) {
    return "OTP must be a 6-digit number";
  }

  return null;
}

export function validateName(value: string, label: string): string | null {
  if (!value.trim()) {
    return `${label} is required`;
  }

  if (value.trim().length < 2) {
    return `${label} must be at least 2 characters`;
  }

  return null;
}
