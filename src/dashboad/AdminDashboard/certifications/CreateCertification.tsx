import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, Award, Building2 } from "lucide-react";
import {
  createCertification,
  type CertificationPayload,
} from "../../../Features/certifications/certifications";
import "./CreateCertification.css";

type Props = {
  onCancel: () => void;
  onCreated: () => void;
};

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const CreateCertification = ({ onCancel, onCreated }: Props) => {
  const [form, setForm] = useState({
    title: "",
    issuer: "",
    description: "",
    imageUrl: "",
    displayOrder: 0,
  });
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleFilePick = (f: File | null) => {
    if (!f) {
      setFile(null);
      setFileName("");
      return;
    }
    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "image/svg+xml",
    ];
    if (!allowed.includes(f.type)) {
      toast.error("File must be a PDF or an image");
      return;
    }
    setFile(f);
    setFileName(f.name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    const issuer = form.issuer.trim();

    if (!title) return toast.error("Title is required");
    if (!issuer) return toast.error("Issuer is required");
    if (title.length > 255) return toast.error("Title is too long (max 255 chars)");
    if (issuer.length > 255) return toast.error("Issuer is too long (max 255 chars)");
    if (form.displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const payload: CertificationPayload = {
        title,
        issuer,
        description: form.description.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        displayOrder: form.displayOrder,
        imageFile: file,
      };
      const response = await createCertification(payload);
      toast.success(response?.message || "Certification created");
      onCreated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to create certification"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="cc-form">
      <div className="cc-form-header">
        <h3>New Certification</h3>
        <button type="button" className="cc-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <div className="cc-grid">
        <div className="cc-field">
          <label>Title *</label>
          <div className="cc-input-wrapper">
            <Award size={14} className="cc-input-icon" />
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. AWS Solutions Architect"
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="cc-field">
          <label>Issuer *</label>
          <div className="cc-input-wrapper">
            <Building2 size={14} className="cc-input-icon" />
            <input
              type="text"
              value={form.issuer}
              onChange={(e) => setForm({ ...form, issuer: e.target.value })}
              placeholder="e.g. Amazon Web Services"
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="cc-field">
          <label>Display Order</label>
          <input
            type="number"
            value={form.displayOrder}
            onChange={(e) =>
              setForm({ ...form, displayOrder: Math.max(0, Number(e.target.value)) })
            }
            min={0}
            disabled={saving}
          />
        </div>

        <div className="cc-field">
          <label>External File URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://example.com/file.pdf"
            disabled={saving}
          />
        </div>

        <div className="cc-field cc-field-full">
          <label>Upload File (PDF or Image)</label>
          <label className="cc-file-input">
            <Upload size={14} />
            <span>{fileName || "Choose PDF or image..."}</span>
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
              disabled={saving}
            />
          </label>
        </div>
      </div>

      <div className="cc-field">
        <label>Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          placeholder="Optional details..."
          disabled={saving}
        />
      </div>

      <div className="cc-form-actions">
        <button type="button" className="cc-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="cc-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="cc-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Create Certification"}
        </button>
      </div>
    </form>
  );
};

export default CreateCertification;