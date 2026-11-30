import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "multipart/form-data",
  } as Record<string, string>;
};

export type SocialLink = {
  id: number;
  platformName: string;
  url: string;
  platformIconCloudinaryUrl?: string | null;
  platformIconUrl?: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export const listSocialLinks = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${ApiDomain}/social-links`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return response.data;
};

export const createSocialLink = async (formData: FormData) => {
  const response = await axios.post(`${ApiDomain}/social-links`, formData, {
    headers: authHeaders(),
  });
  return response.data;
};

export const updateSocialLink = async (id: number, formData: FormData) => {
  const response = await axios.put(`${ApiDomain}/social-links/${id}`, formData, {
    headers: authHeaders(),
  });
  return response.data;
};

export const deleteSocialLink = async (id: number) => {
  const token = localStorage.getItem("token");
  const response = await axios.delete(`${ApiDomain}/social-links/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return response.data;
};