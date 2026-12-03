import axios from "axios";
import { ApiDomain } from "./APIDomain";

export const downloadFromApi = async (
  endpoint: string,
  fallbackFilename: string
): Promise<void> => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${ApiDomain}${endpoint}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    responseType: "blob",
  });

  const contentDisposition = (response.headers["content-disposition"] as string) || "";
  let filename = fallbackFilename;

  if (contentDisposition) {
    const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
    const plainMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
    if (utf8Match?.[1]) filename = decodeURIComponent(utf8Match[1]);
    else if (plainMatch?.[1]) filename = plainMatch[1];
  }

  const blob = response.data as Blob;
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};