import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, Cpu } from "lucide-react";
import { createTechnology, type TechnologyPayload } from "../../../Features/technologies/technologies";
import "./CreateTechnology.css";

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

const CreateTechnology = ({ onCancel, onCreated }: Props) => {
  const [form, setForm] = useState({
    name: "",
    imageUrl: "",
    displayOrder: 0,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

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
      const response = await createTechnology(payload);
      toast.success(response?.message || "Technology created");
      onCreated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to create technology"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ct-form">
      <div className="ct-form-header">
        <h3>New Technology</h3>
        <button type="button" className="ct-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <div className="ct-grid">
        <div className="ct-field ct-field-full">
          <label>Name *</label>
          <div className="ct-input-wrapper">
            <Cpu size={14} className="ct-input-icon" />
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. React, Node.js, PostgreSQL"
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="ct-field">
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

        <div className="ct-field">
          <label>External Image URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://example.com/icon.png"
            disabled={saving}
          />
        </div>

        <div className="ct-field ct-field-full">
          <label>Upload Icon</label>
          <label className="ct-file-input">
            <Upload size={14} />
            <span>{fileName || "Choose image..."}</span>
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

      <div className="ct-form-actions">
        <button type="button" className="ct-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="ct-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="ct-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Create Technology"}
        </button>
      </div>
    </form>
  );
};

export default CreateTechnology;