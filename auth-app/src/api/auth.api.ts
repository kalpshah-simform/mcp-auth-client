import { apiClient } from "./client";
import { encryptPassword } from "../lib/encrypt-password";
import type { ApiMessageOnly, LoginResponse, VerifyOtpResponse } from "./types";

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const encryptedPassword = await encryptPassword(password);

    return apiClient.post<LoginResponse>("/api/v1/auth/login", {
      email,
      password: encryptedPassword,
    });
  },

  refreshSession(): Promise<ApiMessageOnly> {
    return apiClient.post<ApiMessageOnly>("/api/v1/auth/refresh-token");
  },

  logout(): Promise<ApiMessageOnly> {
    return apiClient.post<ApiMessageOnly>("/api/v1/auth/logout");
  },

  forgotPassword(email: string): Promise<ApiMessageOnly> {
    return apiClient.post<ApiMessageOnly>("/api/v1/auth/forgot-password", {
      email,
    });
  },

  verifyOtp(email: string, otp: string): Promise<VerifyOtpResponse> {
    return apiClient.post<VerifyOtpResponse>("/api/v1/auth/verify-otp", {
      email,
      otp,
    });
  },

  async resetPassword(
    email: string,
    newPassword: string,
    resetToken: string,
  ): Promise<ApiMessageOnly> {
    const encryptedNewPassword = await encryptPassword(newPassword);

    return apiClient.post<ApiMessageOnly>("/api/v1/auth/reset-password", {
      email,
      newPassword: encryptedNewPassword,
      resetToken,
    });
  },

  async changePassword(
    oldPassword: string,
    newPassword: string,
  ): Promise<ApiMessageOnly> {
    const [encryptedOldPassword, encryptedNewPassword] = await Promise.all([
      encryptPassword(oldPassword),
      encryptPassword(newPassword),
    ]);

    return apiClient.post<ApiMessageOnly>("/api/v1/auth/change-password", {
      oldPassword: encryptedOldPassword,
      newPassword: encryptedNewPassword,
    });
  },
};
