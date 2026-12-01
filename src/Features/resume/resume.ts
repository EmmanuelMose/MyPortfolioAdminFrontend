import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token
    ? { Authorization: `Bearer ${token}` }
    : ({} as Record<string, string>);
};

export type Resume = {
  id: number;
  fileCloudinaryUrl: string;
  fileUrl: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ResumePayload = {
  fileUrl?: string | null;
  isActive?: boolean;
  resumeFile?: File | null;
};

const toFormData = (data: ResumePayload): FormData => {
  const fd = new FormData();
  if (data.fileUrl !== undefined) fd.append("fileUrl", data.fileUrl ?? "");
  if (data.isActive !== undefined) fd.append("isActive", String(data.isActive));
  if (data.resumeFile) fd.append("resumeFile", data.resumeFile);
  return fd;
};

export const getResume = async () => {
  const response = await axios.get(`${ApiDomain}/resume`);
  return response.data;
};

export const createResume = async (data: ResumePayload) => {
  const response = await axios.post(`${ApiDomain}/resume`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateResume = async (data: ResumePayload) => {
  const response = await axios.put(`${ApiDomain}/resume`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteResume = async () => {
  const response = await axios.delete(`${ApiDomain}/resume`, {
    headers: authHeaders(),
  });
  return response.data;
};