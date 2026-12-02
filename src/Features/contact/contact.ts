import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token
    ? { Authorization: `Bearer ${token}` }
    : ({} as Record<string, string>);
};

export type Contact = {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  message: string;
  contactMethod: string;
  status: "pending" | "solved" | string;
  resolvedAt?: string | null;
  resolvedByAdminId?: number | null;
  createdAt?: string;
};

export type ContactMessage = {
  id: number;
  contactId: number;
  direction: "inbound" | "outbound" | string;
  channel: "email" | "whatsapp" | string;
  fromAddress: string;
  toAddress: string;
  subject?: string | null;
  body: string;
  externalId?: string | null;
  deliveryStatus?: string;
  sentByAdminId?: number | null;
  createdAt: string;
};

export type ContactThread = {
  contact: Contact;
  messages: ContactMessage[];
};

export type ContactPayload = {
  name: string;
  email: string;
  phoneNumber: string;
  message: string;
  contactMethod: "email" | "whatsapp";
};

export const submitContact = async (data: ContactPayload) => {
  const response = await axios.post(`${ApiDomain}/contact`, data);
  return response.data;
};

export const listContacts = async () => {
  const response = await axios.get(`${ApiDomain}/contact`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const getContactById = async (id: number) => {
  const response = await axios.get(`${ApiDomain}/contact/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const getContactThread = async (id: number) => {
  const response = await axios.get(`${ApiDomain}/contact/${id}/thread`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const replyToContact = async (
  id: number,
  data: { subject?: string; body: string }
) => {
  const response = await axios.post(`${ApiDomain}/contact/${id}/reply`, data, {
    headers: authHeaders(),
  });
  return response.data;
};

export const updateContactStatus = async (
  id: number,
  status: "pending" | "solved"
) => {
  const response = await axios.patch(
    `${ApiDomain}/contact/${id}/status`,
    { status },
    { headers: authHeaders() }
  );
  return response.data;
};

export const deleteContact = async (id: number) => {
  const response = await axios.delete(`${ApiDomain}/contact/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const deleteContactMessage = async (messageId: number) => {
  const response = await axios.delete(`${ApiDomain}/contact/messages/${messageId}`, {
    headers: authHeaders(),
  });
  return response.data;
};