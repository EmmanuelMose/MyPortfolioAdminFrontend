import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
};

export type Project = {
  id: number;
  title: string;
  description: string;
  imageCloudinaryUrl?: string | null;
  imageUrl?: string | null;
  liveUrl?: string | null;
  githubUrl?: string | null;
  techStack?: string | null;
  displayOrder: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ProjectPayload = {
  title?: string;
  description?: string;
  imageUrl?: string | null;
  liveUrl?: string | null;
  githubUrl?: string | null;
  techStack?: string | null;
  displayOrder?: number;
  isPublished?: boolean;
  imageFile?: File | null;
};

const toFormData = (data: ProjectPayload): FormData => {
  const fd = new FormData();
  if (data.title !== undefined) fd.append("title", data.title);
  if (data.description !== undefined) fd.append("description", data.description);
  if (data.imageUrl !== undefined) fd.append("imageUrl", data.imageUrl ?? "");
  if (data.liveUrl !== undefined) fd.append("liveUrl", data.liveUrl ?? "");
  if (data.githubUrl !== undefined) fd.append("githubUrl", data.githubUrl ?? "");
  if (data.techStack !== undefined) fd.append("techStack", data.techStack ?? "");
  if (data.displayOrder !== undefined) fd.append("displayOrder", String(data.displayOrder));
  if (data.isPublished !== undefined) fd.append("isPublished", String(data.isPublished));
  if (data.imageFile) fd.append("imageFile", data.imageFile);
  return fd;
};

export const listProjects = async () => {
  const response = await axios.get(`${ApiDomain}/projects`, { headers: authHeaders() });
  return response.data;
};

export const listFeaturedProjects = async () => {
  const response = await axios.get(`${ApiDomain}/projects/featured`);
  return response.data;
};

export const getProjectById = async (id: number) => {
  const response = await axios.get(`${ApiDomain}/projects/${id}`, { headers: authHeaders() });
  return response.data;
};

export const createProject = async (data: ProjectPayload) => {
  const response = await axios.post(`${ApiDomain}/projects`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateProject = async (id: number, data: ProjectPayload) => {
  const response = await axios.put(`${ApiDomain}/projects/${id}`, toFormData(data), {
    headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteProject = async (id: number) => {
  const response = await axios.delete(`${ApiDomain}/projects/${id}`, { headers: authHeaders() });
  return response.data;
};