import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
};

export type Technology = {
  id: number;
  name: string;
  imageCloudinaryUrl?: string | null;
  imageUrl?: string | null;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

export type TechnologyPayload = {
  name?: string;
  imageUrl?: string | null;
  displayOrder?: number;
  imageFile?: File | null;
};

const toFormData = (data: TechnologyPayload): FormData => {
  const fd = new FormData();
  if (data.name !== undefined) fd.append("name", data.name);
  if (data.imageUrl !== undefined) fd.append("imageUrl", data.imageUrl ?? "");
  if (data.displayOrder !== undefined) fd.append("displayOrder", String(data.displayOrder));
  if (data.imageFile) fd.append("imageFile", data.imageFile);
  return fd;
};

export const listTechnologies = async () => {
  const response = await axios.get(`${ApiDomain}/technologies`, { headers: authHeaders() });
  return response.data;
};

export const getTechnologyById = async (id: number) => {
  const response = await axios.get(`${ApiDomain}/technologies/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const createTechnology = async (data: TechnologyPayload) => {
  const response = await axios.post(`${ApiDomain}/technologies`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateTechnology = async (id: number, data: TechnologyPayload) => {
  const response = await axios.put(`${ApiDomain}/technologies/${id}`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteTechnology = async (id: number) => {
  const response = await axios.delete(`${ApiDomain}/technologies/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};