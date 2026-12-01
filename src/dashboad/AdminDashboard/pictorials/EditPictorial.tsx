import { useState } from "react";
import { toast } from "sonner";
import { X, Loader2, Upload, ImageIcon, Folder } from "lucide-react";
import {
  updatePictorial,
  PICTORIAL_CATEGORIES,
  type Pictorial,
  type PictorialCategory,
  type PictorialPayload,
} from "../../../Features/pictorials/pictorials";
import "./EditPictorial.css";

type Props = {
  pictorial: Pictorial;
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

const EditPictorial = ({ pictorial, onCancel, onUpdated }: Props) => {
  const [form, setForm] = useState<{
    category: PictorialCategory;
    title: string;
    description: string;
    imageUrl: string;
    displayOrder: number;
  }>({
    category: pictorial.category,
    title: pictorial.title || "",
    description: pictorial.description || "",
    imageUrl: pictorial.imageUrl || "",
    displayOrder: pictorial.displayOrder,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  const existingImage = pictorial.imageCloudinaryUrl || pictorial.imageUrl || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.title && form.title.trim().length > 255) {
      return toast.error("Title is too long (max 255 chars)");
    }
    if (form.displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const payload: PictorialPayload = {
        category: form.category,
        title: form.title.trim() || null,
        description: form.description.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        displayOrder: form.displayOrder,
        imageFile,
      };
      const response = await updatePictorial(pictorial.id, payload);
      toast.success(response?.message || "Pictorial updated");
      onUpdated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update pictorial"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="epic-form">
      <div className="epic-form-header">
        <h3>Edit Pictorial</h3>
        <button type="button" className="epic-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <p className="epic-editing-label">
        Editing <strong>{pictorial.title || `Pictorial #${pictorial.id}`}</strong>
      </p>

      <div className="epic-grid">
        <div className="epic-field epic-field-full">
          <label>Category *</label>
          <div className="epic-input-wrapper">
            <Folder size={14} className="epic-input-icon" />
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as PictorialCategory })
              }
              required
              disabled={saving}
            >
              {PICTORIAL_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="epic-field epic-field-full">
          <label>Title</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            maxLength={255}
            disabled={saving}
          />
        </div>

        <div className="epic-field">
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

        <div className="epic-field">
          <label>External Image URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://example.com/image.jpg"
            disabled={saving}
          />
        </div>

        <div className="epic-field epic-field-full">
          <label>
            Replace Image
            {existingImage && (
              <span className="epic-existing-note">
                {" "}
                — current: {existingImage.split("/").pop()?.split("?")[0]}
              </span>
            )}
          </label>
          <label className="epic-file-input">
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

      <div className="epic-field">
        <label>Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          disabled={saving}
        />
      </div>

      <div className="epic-form-actions">
        <button type="button" className="epic-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="epic-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="epic-spin" /> : <ImageIcon size={14} />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EditPictorial;