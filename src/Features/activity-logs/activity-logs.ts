import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token
    ? { Authorization: `Bearer ${token}` }
    : ({} as Record<string, string>);
};

export type ActivityLog = {
  id: number;
  userType: string;
  userIdentifier: string | null;
  actionType: string;
  actionDetails: string | null;
  ipAddress: string | null;
  createdAt: string;
};

export const listLogs = async () => {
  const response = await axios.get(`${ApiDomain}/activity-logs`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const listVisitorLogs = async () => {
  const response = await axios.get(`${ApiDomain}/activity-logs/visitors`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const listAdminLogs = async () => {
  const response = await axios.get(`${ApiDomain}/activity-logs/admins`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const getLogById = async (id: number) => {
  const response = await axios.get(`${ApiDomain}/activity-logs/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const deleteLog = async (id: number) => {
  const response = await axios.delete(`${ApiDomain}/activity-logs/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const deleteAllLogs = async () => {
  const response = await axios.delete(`${ApiDomain}/activity-logs/clear-all`, {
    headers: authHeaders(),
  });
  return response.data;
};