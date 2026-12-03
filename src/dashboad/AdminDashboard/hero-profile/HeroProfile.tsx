import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Pencil, Loader2, User, Image as ImageIcon, Eye, Download } from "lucide-react";
import { getHeroProfile } from "../../../Features/hero-profile/heroProfile";
import { useAuth } from "../../../context/AuthContext";
import { downloadFromApi } from "../../../utils/downloadFile";
import CreateHeroProfile from "./CreateHeroProfile";
import EditHeroProfile from "./EditHeroProfile";
import "./HeroProfile.css";

export type HeroProfileData = {
  id: number;
  fullName: string;
  greeting: string;
  bio: string;
  cvCloudinaryUrl?: string | null;
  cvUploadUrl?: string | null;
  profileImageCloudinaryUrl?: string | null;
  profileImageUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const HeroProfile = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";

  const [profile, setProfile] = useState<HeroProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const response = await getHeroProfile();
      if (response?.success && response.data) setProfile(response.data);
      else setProfile(null);
    } catch (err: any) {
      if (err?.response?.status === 404) {
        setProfile(null);
      } else {
        toast.error(extractMessage(err, "Failed to load profile"));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaved = async () => {
    setCreating(false);
    setEditing(false);
    await load();
  };

  const cvUrl = profile?.cvCloudinaryUrl || profile?.cvUploadUrl || "";
  const imageUrl = profile?.profileImageCloudinaryUrl || profile?.profileImageUrl || "";

  const buildCvFilename = () => {
    const baseName = profile?.fullName
      ? profile.fullName.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9._-]/g, "")
      : "CV";
    return `${baseName}_CV.pdf`;
  };

  const handleDownloadCv = async () => {
    if (!profile) return;
    setDownloading(true);
    try {
      await downloadFromApi("/hero-profile/download-cv", buildCvFilename());
    } catch {
      toast.error("Failed to download CV");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="hero-loading-state">
        <Loader2 size={26} className="hero-spin" />
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!profile && !creating) {
    return (
      <div className="hero-page">
        <div className="hero-empty">
          <User size={28} className="hero-empty-icon" />
          <h2>No Hero Profile Yet</h2>
          <p>Create the hero profile that visitors see first when they visit the portfolio.</p>
          <button className="hero-add-btn" onClick={() => setCreating(true)}>
            <User size={15} />
            Create Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="hero-page">
      <div className="hero-header">
        <div className="hero-header-text">
          <h2>Hero Profile</h2>
          <p className="hero-subtitle">The first impression of the portfolio — name, bio, image, and CV</p>
        </div>
        {profile && !editing && !creating && (
          <button className="hero-edit-btn" onClick={() => setEditing(true)}>
            <Pencil size={15} />
            Edit Profile
          </button>
        )}
      </div>

      <div className="hero-form-anchor">
        {creating && <CreateHeroProfile onCancel={() => setCreating(false)} onCreated={handleSaved} />}
        {editing && profile && (
          <EditHeroProfile
            profile={profile}
            onCancel={() => setEditing(false)}
            onUpdated={handleSaved}
          />
        )}
      </div>

      {profile && !editing && !creating && (
        <div className="hero-display">
          <div className="hero-display-image-wrapper">
            {imageUrl ? (
              <img src={imageUrl} alt={profile.fullName} className="hero-display-image" />
            ) : (
              <div className="hero-display-image-placeholder">
                <ImageIcon size={26} />
                <span>No image</span>
              </div>
            )}
          </div>

          <div className="hero-display-text">
            <span className="hero-display-greeting">{profile.greeting}</span>
            <h1 className="hero-display-name">{profile.fullName}</h1>
            <p className="hero-display-bio">{profile.bio}</p>

            {cvUrl && (
              <div className="hero-cv-actions">
                {isSuperAdmin ? (
                  <button
                    onClick={handleDownloadCv}
                    className="hero-cv-btn hero-cv-download"
                    title="Download CV"
                    disabled={downloading}
                  >
                    {downloading ? <Loader2 size={14} className="hero-spin" /> : <Download size={14} />}
                    {downloading ? "Downloading..." : "Download CV"}
                  </button>
                ) : (
                  <span className="hero-cv-note" title="Admins cannot download the CV">
                    <Eye size={14} />
                    CV available — request via the portfolio site
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HeroProfile;