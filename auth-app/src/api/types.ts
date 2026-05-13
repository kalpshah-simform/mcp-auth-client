export type UserInfo = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
};

export type ApiMessageOnly = {
  message: string;
  error?: unknown | null;
  data?: null;
  statusCode?: number;
};

export type LoginResponse = {
  error: null;
  message: string;
  data: {
    userInfo: UserInfo;
  };
};

export type ProfileResponse = {
  error: null;
  message: string;
  data: UserInfo;
};

export type VerifyOtpResponse = {
  message: string;
  statusCode: number;
  data: {
    success: true;
    resetToken: string;
  };
};

export type ApiError = {
  status: number;
  message: string;
};
