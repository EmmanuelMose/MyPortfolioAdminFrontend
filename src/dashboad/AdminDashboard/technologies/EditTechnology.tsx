import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, Cpu } from "lucide-react";
import {
  updateTechnology,
  type Technology,
  type TechnologyPayload,
} from "../../../Features/technologies/technologies";
import "./EditTechnology.css";

type Props = {
  technology: Technology;
  onCancel: () => void;
  onUpdated: () => void;
};

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const EditTechnology = ({ technology, onCancel, onUpdated }: Props) => {
  const [form, setForm] = useState({
    name: technology.name,
    imageUrl: technology.imageUrl || "",
    displayOrder: technology.displayOrder,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  const existingImage = technology.imageCloudinaryUrl || technology.imageUrl || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();

    if (!name) return toast.error("Name is required");
    if (name.length < 2) return toast.error("Name is too short");
    if (name.length > 255) return toast.error("Name is too long (max 255 chars)");
    if (form.displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const payload: TechnologyPayload = {
        name,
        imageUrl: form.imageUrl.trim() || null,
        displayOrder: form.displayOrder,
        imageFile,
      };
      const response = await updateTechnology(technology.id, payload);
      toast.success(response?.message || "Technology updated");
      onUpdated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update technology"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="et-form">
      <div className="et-form-header">
        <h3>Edit Technology</h3>
        <button type="button" className="et-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <p className="et-editing-label">
        Editing <strong>{technology.name}</strong>
      </p>

      <div className="et-grid">
        <div className="et-field et-field-full">
          <label>Name *</label>
          <div className="et-input-wrapper">
            <Cpu size={14} className="et-input-icon" />
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="et-field">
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

        <div className="et-field">
          <label>External Image URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://example.com/icon.png"
            disabled={saving}
          />
        </div>

        <div className="et-field et-field-full">
          <label>
            Replace Icon
            {existingImage && (
              <span className="et-existing-note">
                {" "}
                — current: {existingImage.split("/").pop()?.split("?")[0]}
              </span>
            )}
          </label>
          <label className="et-file-input">
            <Upload size={14} />
            <span>{fileName || "Choose new image..."}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setImageFile(file);
                setFileName(file?.name || "");
              }}
              disabled={saving}
            />
          </label>
        </div>
      </div>

      <div className="et-form-actions">
        <button type="button" className="et-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="et-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="et-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EditTechnology;