import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
};

export type PictorialCategory = "TECH_FIELD" | "OTHER_ASPECTS_OF_LIFE";

export const PICTORIAL_CATEGORIES: { value: PictorialCategory; label: string }[] = [
  { value: "TECH_FIELD", label: "Tech Field" },
  { value: "OTHER_ASPECTS_OF_LIFE", label: "Other Aspects of Life" },
];

export type Pictorial = {
  id: number;
  category: PictorialCategory;
  title?: string | null;
  description?: string | null;
  imageCloudinaryUrl?: string | null;
  imageUrl?: string | null;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

export type PictorialPayload = {
  category?: PictorialCategory;
  title?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  displayOrder?: number;
  imageFile?: File | null;
};

const toFormData = (data: PictorialPayload): FormData => {
  const fd = new FormData();
  if (data.category !== undefined) fd.append("category", data.category);
  if (data.title !== undefined) fd.append("title", data.title ?? "");
  if (data.description !== undefined) fd.append("description", data.description ?? "");
  if (data.imageUrl !== undefined) fd.append("imageUrl", data.imageUrl ?? "");
  if (data.displayOrder !== undefined) fd.append("displayOrder", String(data.displayOrder));
  if (data.imageFile) fd.append("imageFile", data.imageFile);
  return fd;
};

export const listPictorials = async () => {
  const response = await axios.get(`${ApiDomain}/pictorials`, { headers: authHeaders() });
  return response.data;
};

export const listPictorialsByCategory = async (category: PictorialCategory) => {
  const response = await axios.get(`${ApiDomain}/pictorials/category/${category}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const getPictorialById = async (id: number) => {
  const response = await axios.get(`${ApiDomain}/pictorials/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const createPictorial = async (data: PictorialPayload) => {
  const response = await axios.post(`${ApiDomain}/pictorials`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updatePictorial = async (id: number, data: PictorialPayload) => {
  const response = await axios.put(`${ApiDomain}/pictorials/${id}`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deletePictorial = async (id: number) => {
  const response = await axios.delete(`${ApiDomain}/pictorials/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const categoryLabel = (value: PictorialCategory): string =>
  PICTORIAL_CATEGORIES.find((c) => c.value === value)?.label ?? value;