import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, User, FileText, Image as ImageIcon } from "lucide-react";
import { updateHeroProfile } from "../../../Features/hero-profile/heroProfile";
import type { HeroProfileData } from "./HeroProfile";
import "./EditHeroProfile.css";

type Props = {
  profile: HeroProfileData;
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

const EditHeroProfile = ({ profile, onCancel, onUpdated }: Props) => {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    greeting: profile.greeting,
    bio: profile.bio,
    cvUploadUrl: profile.cvUploadUrl || "",
    profileImageUrl: profile.profileImageUrl || "",
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const existingImage =
    profile.profileImageCloudinaryUrl || profile.profileImageUrl || "";
  const existingCv = profile.cvCloudinaryUrl || profile.cvUploadUrl || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.fullName.trim()) return toast.error("Full name is required");
    if (form.fullName.trim().length < 2) return toast.error("Full name is too short");
    if (!form.greeting.trim()) return toast.error("Greeting is required");
    if (!form.bio.trim()) return toast.error("Bio is required");
    if (form.bio.trim().length < 20) return toast.error("Bio should be at least 20 characters");

    setSaving(true);
    try {
      const data = new FormData();
      data.append("fullName", form.fullName.trim());
      data.append("greeting", form.greeting.trim());
      data.append("bio", form.bio.trim());
      if (form.cvUploadUrl.trim()) data.append("cvUploadUrl", form.cvUploadUrl.trim());
      if (form.profileImageUrl.trim()) data.append("profileImageUrl", form.profileImageUrl.trim());
      if (cvFile) data.append("cvFile", cvFile);
      if (profileImageFile) data.append("profileImageFile", profileImageFile);

      const response = await updateHeroProfile(data);
      toast.success(response?.message || "Hero profile updated");
      onUpdated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="hep-form">
      <div className="hep-form-header">
        <h3>Edit Hero Profile</h3>
        <button type="button" className="hep-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <p className="hep-editing-label">
        Editing <strong>{profile.fullName}</strong>
      </p>

      <section className="hep-section">
        <div className="hep-section-head">
          <div className="hep-section-icon">
            <User size={15} />
          </div>
          <div>
            <h4>Basic Information</h4>
            <p>What visitors see first on your portfolio.</p>
          </div>
        </div>

        <div className="hep-fields">
          <div className="hep-field">
            <label>Full Name *</label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
              disabled={saving}
            />
          </div>

          <div className="hep-field">
            <label>Greeting *</label>
            <input
              type="text"
              value={form.greeting}
              onChange={(e) => setForm({ ...form, greeting: e.target.value })}
              required
              disabled={saving}
            />
          </div>

          <div className="hep-field">
            <label>Bio *</label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={5}
              required
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <section className="hep-section">
        <div className="hep-section-head">
          <div className="hep-section-icon">
            <FileText size={15} />
          </div>
          <div>
            <h4>Curriculum Vitae</h4>
            <p>Upload a new PDF to replace, or update the URL.</p>
          </div>
        </div>

        {existingCv && (
          <div className="hep-existing">
            <FileText size={13} />
            <span className="hep-existing-text">
              Current CV: <strong>{existingCv.split("/").pop()?.split("?")[0]}</strong>
            </span>
          </div>
        )}

        <div className="hep-row">
          <div className="hep-field">
            <label>Replace CV (PDF)</label>
            <label className="hep-file-input">
              <FileText size={14} />
              <span>{cvFile?.name || "Choose new PDF..."}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                disabled={saving}
              />
            </label>
          </div>

          <div className="hep-field">
            <label>Or Update CV URL</label>
            <input
              type="url"
              value={form.cvUploadUrl}
              onChange={(e) => setForm({ ...form, cvUploadUrl: e.target.value })}
              placeholder="https://..."
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <section className="hep-section">
        <div className="hep-section-head">
          <div className="hep-section-icon">
            <ImageIcon size={15} />
          </div>
          <div>
            <h4>Profile Image</h4>
            <p>Square images look best. 800×800 or larger recommended.</p>
          </div>
        </div>

        {existingImage && (
          <div className="hep-image-preview">
            <img src={existingImage} alt="Current profile" />
            <div className="hep-image-preview-text">
              <span className="hep-image-preview-label">Current image</span>
              <span className="hep-image-preview-hint">Upload a new one to replace it</span>
            </div>
          </div>
        )}

        <div className="hep-row">
          <div className="hep-field">
            <label>Replace Image</label>
            <label className="hep-file-input">
              <ImageIcon size={14} />
              <span>{profileImageFile?.name || "Choose new image..."}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProfileImageFile(e.target.files?.[0] || null)}
                disabled={saving}
              />
            </label>
          </div>

          <div className="hep-field">
            <label>Or Update Image URL</label>
            <input
              type="url"
              value={form.profileImageUrl}
              onChange={(e) => setForm({ ...form, profileImageUrl: e.target.value })}
              placeholder="https://..."
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <div className="hep-form-actions">
        <button type="button" className="hep-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="hep-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="hep-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EditHeroProfile;