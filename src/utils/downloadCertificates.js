import api from "../api/api";

/**
 * Download every completed certificate of one person as a single zip of PDFs.
 *
 * Throws an Error whose message is the server's, so callers can toast it as is.
 * With responseType "blob" an error body also arrives as a Blob, so it is read
 * back as text before the message is taken from it.
 */
export async function downloadStaffCertificates(staffId) {
  let res;
  try {
    res = await api.get(`/certificates/staff/${staffId}/download`, { responseType: "blob" });
  } catch (err) {
    let message = "Could not download certificates";
    const body = err?.response?.data;
    if (body instanceof Blob) {
      try {
        const parsed = JSON.parse(await body.text());
        message = parsed?.message || parsed?.error || message;
      } catch {
        // Not JSON: keep the generic message.
      }
    } else if (body?.message || body?.error) {
      message = body.message || body.error;
    }
    throw new Error(message);
  }

  const disposition = res.headers?.["content-disposition"] || "";
  const match = /filename="([^"]+)"/.exec(disposition);
  const fileName = match ? match[1] : "certificates.zip";

  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
