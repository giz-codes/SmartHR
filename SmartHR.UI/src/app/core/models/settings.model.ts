export interface UserProfile {
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department: string | null;
}

export interface UpdateProfileRequest {
  fullName: string;
  email: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}
