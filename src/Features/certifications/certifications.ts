import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
};

export type Certification = {
  id: number;
  title: string;
  description?: string | null;
  issuer: string;
  imageCloudinaryUrl?: string | null;
  imageUrl?: string | null;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

export type CertificationPayload = {
  title?: string;
  description?: string | null;
  issuer?: string;
  imageUrl?: string | null;
  displayOrder?: number;
  imageFile?: File | null;
};

const toFormData = (data: CertificationPayload): FormData => {
  const fd = new FormData();
  if (data.title !== undefined) fd.append("title", data.title);
  if (data.description !== undefined) fd.append("description", data.description ?? "");
  if (data.issuer !== undefined) fd.append("issuer", data.issuer);
  if (data.imageUrl !== undefined) fd.append("imageUrl", data.imageUrl ?? "");
  if (data.displayOrder !== undefined) fd.append("displayOrder", String(data.displayOrder));
  if (data.imageFile) fd.append("imageFile", data.imageFile);
  return fd;
};

export const listCertifications = async () => {
  const response = await axios.get(`${ApiDomain}/certifications`, { headers: authHeaders() });
  return response.data;
};

export const listFeaturedCertifications = async () => {
  const response = await axios.get(`${ApiDomain}/certifications/featured`);
  return response.data;
};

export const getCertificationById = async (id: number) => {
  const response = await axios.get(`${ApiDomain}/certifications/${id}`, { headers: authHeaders() });
  return response.data;
};

export const createCertification = async (data: CertificationPayload) => {
  const response = await axios.post(`${ApiDomain}/certifications`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateCertification = async (id: number, data: CertificationPayload) => {
  const response = await axios.put(`${ApiDomain}/certifications/${id}`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteCertification = async (id: number) => {
  const response = await axios.delete(`${ApiDomain}/certifications/${id}`, { headers: authHeaders() });
  return response.data;
};

export const requestCertificationDownload = async (id: number, requesterEmail: string) => {
  const response = await axios.post(`${ApiDomain}/certifications/${id}/request-download`, {
    requesterEmail,
  });
  return response.data;
};