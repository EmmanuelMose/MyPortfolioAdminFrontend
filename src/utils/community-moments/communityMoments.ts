import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
};

export type CommunityMoment = {
  id: number;
  title: string;
  description?: string | null;
  dateOfEvent?: string | null;
  imageCloudinaryUrl?: string | null;
  imageUrl?: string | null;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

export type CommunityMomentPayload = {
  title?: string;
  description?: string | null;
  dateOfEvent?: string | null;
  imageUrl?: string | null;
  displayOrder?: number;
  imageFile?: File | null;
};

const toFormData = (data: CommunityMomentPayload): FormData => {
  const fd = new FormData();
  if (data.title !== undefined) fd.append("title", data.title);
  if (data.description !== undefined) fd.append("description", data.description ?? "");
  if (data.dateOfEvent !== undefined) fd.append("dateOfEvent", data.dateOfEvent ?? "");
  if (data.imageUrl !== undefined) fd.append("imageUrl", data.imageUrl ?? "");
  if (data.displayOrder !== undefined) fd.append("displayOrder", String(data.displayOrder));
  if (data.imageFile) fd.append("imageFile", data.imageFile);
  return fd;
};

export const listCommunityMoments = async () => {
  const response = await axios.get(`${ApiDomain}/community-moments`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const getCommunityMomentById = async (id: number) => {
  const response = await axios.get(`${ApiDomain}/community-moments/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const createCommunityMoment = async (data: CommunityMomentPayload) => {
  const response = await axios.post(`${ApiDomain}/community-moments`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateCommunityMoment = async (id: number, data: CommunityMomentPayload) => {
  const response = await axios.put(`${ApiDomain}/community-moments/${id}`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteCommunityMoment = async (id: number) => {
  const response = await axios.delete(`${ApiDomain}/community-moments/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};