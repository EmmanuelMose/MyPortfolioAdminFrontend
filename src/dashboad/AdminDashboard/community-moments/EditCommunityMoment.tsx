import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, Users, Calendar } from "lucide-react";
import {
  updateCommunityMoment,
  type CommunityMoment,
  type CommunityMomentPayload,
} from "../../../Features/community-moments/communityMoments";
import "./EditCommunityMoment.css";

type Props = {
  moment: CommunityMoment;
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

const EditCommunityMoment = ({ moment, onCancel, onUpdated }: Props) => {
  const [form, setForm] = useState({
    title: moment.title,
    description: moment.description || "",
    dateOfEvent: moment.dateOfEvent || "",
    imageUrl: moment.imageUrl || "",
    displayOrder: moment.displayOrder,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  const existingImage = moment.imageCloudinaryUrl || moment.imageUrl || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();

    if (!title) return toast.error("Title is required");
    if (title.length < 2) return toast.error("Title is too short");
    if (title.length > 255) return toast.error("Title is too long (max 255 chars)");
    if (form.displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const payload: CommunityMomentPayload = {
        title,
        description: form.description.trim() || null,
        dateOfEvent: form.dateOfEvent.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        displayOrder: form.displayOrder,
        imageFile,
      };
      const response = await updateCommunityMoment(moment.id, payload);
      toast.success(response?.message || "Community moment updated");
      onUpdated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update community moment"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ecm-form">
      <div className="ecm-form-header">
        <h3>Edit Community Moment</h3>
        <button type="button" className="ecm-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <p className="ecm-editing-label">
        Editing <strong>{moment.title}</strong>
      </p>

      <div className="ecm-grid">
        <div className="ecm-field ecm-field-full">
          <label>Title *</label>
          <div className="ecm-input-wrapper">
            <Users size={14} className="ecm-input-icon" />
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="ecm-field">
          <label>Date of Event</label>
          <div className="ecm-input-wrapper">
            <Calendar size={14} className="ecm-input-icon" />
            <input
              type="date"
              value={form.dateOfEvent}
              onChange={(e) => setForm({ ...form, dateOfEvent: e.target.value })}
              disabled={saving}
            />
          </div>
        </div>

        <div className="ecm-field">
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

        <div className="ecm-field ecm-field-full">
          <label>External Image URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://example.com/image.jpg"
            disabled={saving}
          />
        </div>

        <div className="ecm-field ecm-field-full">
          <label>
            Replace Image
            {existingImage && (
              <span className="ecm-existing-note">
                {" "}
                — current: {existingImage.split("/").pop()?.split("?")[0]}
              </span>
            )}
          </label>
          <label className="ecm-file-input">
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

      <div className="ecm-field">
        <label>Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          disabled={saving}
        />
      </div>

      <div className="ecm-form-actions">
        <button type="button" className="ecm-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="ecm-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="ecm-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EditCommunityMoment;