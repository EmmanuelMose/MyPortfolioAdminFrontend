import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, Link as LinkIcon, Image as ImageIcon } from "lucide-react";
import { updateSocialLink, type SocialLink } from "../../../Features/social-links/socialLinks";
import "./EditSocialLink.css";

type Props = {
  link: SocialLink;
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

const EditSocialLink = ({ link, onCancel, onUpdated }: Props) => {
  const [form, setForm] = useState({
    platformName: link.platformName,
    url: link.url,
    platformIconUrl: link.platformIconUrl || "",
    displayOrder: link.displayOrder,
    isActive: link.isActive,
  });
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const existingIcon = link.platformIconCloudinaryUrl || link.platformIconUrl || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const platformName = form.platformName.trim();
    const url = form.url.trim();
    const platformIconUrl = form.platformIconUrl.trim();

    if (!platformName) return toast.error("Platform name is required");
    if (platformName.length > 100) return toast.error("Platform name is too long");
    if (!url) return toast.error("URL is required");
    if (!/^https?:\/\/.+\..+/i.test(url) && !url.includes("@")) {
      return toast.error("Enter a valid URL (https://...)");
    }
    if (platformIconUrl && !/^https?:\/\/.+\..+/i.test(platformIconUrl)) {
      return toast.error("Icon URL is invalid");
    }
    if (form.displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const data = new FormData();
      data.append("platformName", platformName);
      data.append("url", url);
      if (platformIconUrl) data.append("platformIconUrl", platformIconUrl);
      data.append("displayOrder", String(form.displayOrder));
      data.append("isActive", String(form.isActive));
      if (iconFile) data.append("platformIconFile", iconFile);

      const response = await updateSocialLink(link.id, data);
      toast.success(response?.message || "Social link updated");
      onUpdated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update social link"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="esl-form">
      <div className="esl-form-header">
        <h3>Edit Social Link</h3>
        <button type="button" className="esl-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <p className="esl-editing-label">
        Editing <strong>{link.platformName}</strong>
      </p>

      <div className="esl-grid">
        <div className="esl-field">
          <label>Platform Name *</label>
          <input
            type="text"
            value={form.platformName}
            onChange={(e) => setForm({ ...form, platformName: e.target.value })}
            maxLength={100}
            required
            disabled={saving}
          />
        </div>

        <div className="esl-field">
          <label>URL *</label>
          <div className="esl-input-wrapper">
            <LinkIcon size={14} className="esl-input-icon" />
            <input
              type="text"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="esl-field">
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

        <div className="esl-field">
          <label>Visibility</label>
          <button
            type="button"
            className={`esl-toggle ${form.isActive ? "esl-toggle-on" : ""}`}
            onClick={() => setForm({ ...form, isActive: !form.isActive })}
            disabled={saving}
          >
            {form.isActive ? "Visible" : "Hidden"}
          </button>
        </div>
      </div>

      {existingIcon && (
        <div className="esl-existing">
          <ImageIcon size={14} />
          <img src={existingIcon} alt="Current icon" className="esl-existing-img" />
          <span className="esl-existing-text">Current icon</span>
        </div>
      )}

      <div className="esl-grid">
        <div className="esl-field">
          <label>Replace Icon File</label>
          <label className="esl-file-input">
            <Upload size={14} />
            <span>{iconFile?.name || "Choose new image..."}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setIconFile(e.target.files?.[0] || null)}
              disabled={saving}
            />
          </label>
        </div>

        <div className="esl-field">
          <label>Or Update Icon URL</label>
          <input
            type="url"
            value={form.platformIconUrl}
            onChange={(e) => setForm({ ...form, platformIconUrl: e.target.value })}
            placeholder="https://..."
            disabled={saving}
          />
        </div>
      </div>

      <div className="esl-form-actions">
        <button type="button" className="esl-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="esl-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="esl-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EditSocialLink;