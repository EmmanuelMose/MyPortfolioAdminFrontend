import axios from "axios";
import { ApiDomain } from "../../utils/APIDomain";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token
    ? { Authorization: `Bearer ${token}` }
    : ({} as Record<string, string>);
};

export type Setting = {
  id: number;
  settingKey: string;
  settingValue: string;
};

export const listSettings = async () => {
  const response = await axios.get(`${ApiDomain}/settings`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const listPublicSettings = async () => {
  const response = await axios.get(`${ApiDomain}/settings/public`);
  return response.data;
};

export const getSettingByKey = async (key: string) => {
  const response = await axios.get(`${ApiDomain}/settings/${key}`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const upsertSetting = async (key: string, value: string) => {
  const response = await axios.put(
    `${ApiDomain}/settings/${key}`,
    { value },
    { headers: authHeaders() }
  );
  return response.data;
};

export const bulkUpdateSettings = async (
  settings: { key: string; value: string }[]
) => {
  const response = await axios.patch(
    `${ApiDomain}/settings/bulk`,
    { settings },
    { headers: authHeaders() }
  );
  return response.data;
};

export const deleteSetting = async (key: string) => {
  const response = await axios.delete(`${ApiDomain}/settings/${key}`, {
    headers: authHeaders(),
  });
  return response.data;
};