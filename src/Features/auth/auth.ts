import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

export const loginUser = async (data: { email: string; password: string }) => {
  const response = await axios.post(`${ApiDomain}/auth/login`, data);
  return response.data;
};

export const loginWithTotpOnly = async (data: { code: string }) => {
  const response = await axios.post(`${ApiDomain}/auth/login-totp-only`, data);
  return response.data;
};

export const sendOtpForTotpLogin = async (data: {
  tempToken: string;
  channel: "email" | "whatsapp";
}) => {
  const response = await axios.post(`${ApiDomain}/auth/login-totp-only/send-otp`, data);
  return response.data;
};

export const verifyOtpForTotpLogin = async (data: {
  tempToken: string;
  code: string;
  channel: "email" | "whatsapp";
}) => {
  const response = await axios.post(`${ApiDomain}/auth/login-totp-only/verify-otp`, data);
  return response.data;
};

export const verifyTotp = async (data: { tempToken: string; code: string }) => {
  const response = await axios.post(`${ApiDomain}/auth/verify-totp`, data);
  return response.data;
};

export const sendEmailOtp = async (data: { tempToken: string }) => {
  const response = await axios.post(`${ApiDomain}/auth/send-email-otp`, data);
  return response.data;
};

export const sendWhatsAppOtp = async (data: { tempToken: string }) => {
  const response = await axios.post(`${ApiDomain}/auth/send-whatsapp-otp`, data);
  return response.data;
};

export const verifyOtp = async (data: {
  tempToken: string;
  code: string;
  channel: "email" | "whatsapp";
}) => {
  const response = await axios.post(`${ApiDomain}/auth/verify-otp`, data);
  return response.data;
};

export const setupTotp = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.post(
    `${ApiDomain}/auth/totp/setup`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

export const verifyTotpSetup = async (code: string) => {
  const token = localStorage.getItem("token");
  const response = await axios.post(
    `${ApiDomain}/auth/totp/verify-setup`,
    { code },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

export const registerUser = async (data: {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
}) => {
  const response = await axios.post(`${ApiDomain}/auth/register`, data);
  return response.data;
};

export const verifyAccount = async (email: string, code: string) => {
  const response = await axios.post(`${ApiDomain}/auth/verify-account`, { email, code });
  return response.data;
};

export const forgotPassword = async (email: string) => {
  const response = await axios.post(`${ApiDomain}/auth/forgot-password`, { email });
  return response.data;
};

export const verifyResetCode = async (email: string, code: string) => {
  const response = await axios.post(`${ApiDomain}/auth/verify-reset-code`, { email, code });
  return response.data;
};

export const resetPassword = async (email: string, newPassword: string) => {
  const response = await axios.post(`${ApiDomain}/auth/reset-password`, { email, newPassword });
  return response.data;
};

export const getMe = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${ApiDomain}/auth/me`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return response.data;
};