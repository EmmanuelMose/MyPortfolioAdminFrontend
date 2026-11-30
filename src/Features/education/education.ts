import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
};

export type Education = {
  id: number;
  institutionName: string;
  degreeOrCourse: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  imageCloudinaryUrl?: string | null;
  imageUrl?: string | null;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

export type EducationPayload = {
  institutionName?: string;
  degreeOrCourse?: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  imageUrl?: string | null;
  displayOrder?: number;
  imageFile?: File | null;
};

const toFormData = (data: EducationPayload): FormData => {
  const fd = new FormData();
  if (data.institutionName !== undefined) fd.append("institutionName", data.institutionName);
  if (data.degreeOrCourse !== undefined) fd.append("degreeOrCourse", data.degreeOrCourse);
  if (data.description !== undefined) fd.append("description", data.description ?? "");
  if (data.startDate !== undefined) fd.append("startDate", data.startDate ?? "");
  if (data.endDate !== undefined) fd.append("endDate", data.endDate ?? "");
  if (data.imageUrl !== undefined) fd.append("imageUrl", data.imageUrl ?? "");
  if (data.displayOrder !== undefined) fd.append("displayOrder", String(data.displayOrder));
  if (data.imageFile) fd.append("imageFile", data.imageFile);
  return fd;
};

export const listEducation = async () => {
  const response = await axios.get(`${ApiDomain}/education`, { headers: authHeaders() });
  return response.data;
};

export const getEducationById = async (id: number) => {
  const response = await axios.get(`${ApiDomain}/education/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const createEducation = async (data: EducationPayload) => {
  const response = await axios.post(`${ApiDomain}/education`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateEducation = async (id: number, data: EducationPayload) => {
  const response = await axios.put(`${ApiDomain}/education/${id}`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteEducation = async (id: number) => {
  const response = await axios.delete(`${ApiDomain}/education/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};