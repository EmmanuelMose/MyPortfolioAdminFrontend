import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
};

export type DownloadRequest = {
  id: number;
  requestType: "CV" | "RESUME" | "CERTIFICATION";
  targetId?: number | null;
  requesterEmail: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "USED";
  token?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export const listDownloadRequests = async () => {
  const response = await axios.get(`${ApiDomain}/download-requests`, { headers: authHeaders() });
  return response.data;
};

export const approveDownloadRequest = async (id: number) => {
  const response = await axios.patch(
    `${ApiDomain}/download-requests/${id}/approve`,
    {},
    { headers: authHeaders() }
  );
  return response.data;
};

export const rejectDownloadRequest = async (id: number) => {
  const response = await axios.patch(
    `${ApiDomain}/download-requests/${id}/reject`,
    {},
    { headers: authHeaders() }
  );
  return response.data;
};

export const deleteDownloadRequest = async (id: number) => {
  const response = await axios.delete(`${ApiDomain}/download-requests/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};