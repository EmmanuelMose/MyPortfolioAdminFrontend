import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  getResume,
  createResume,
  updateResume,
  deleteResume,
  type Resume as ResumeType,
} from "../../../Features/resume/resume";
import { downloadFromApi } from "../../../utils/downloadFile";
import { useAuth } from "../../../context/AuthContext";
import "./Resume.css";

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const formatDate = (raw?: string | null): string => {
  if (!raw) return "";
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

const Resume = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";

  const [resume, setResume] = useState<ResumeType | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [fileError, setFileError] = useState("");

  const formRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getResume();
      if (response?.success && response.data) {
        setResume(response.data);
        setIsActive(response.data.isActive);
      }
    } catch (err: any) {
      if (err?.response?.status === 404) {
        setResume(null);
      } else {
        toast.error(extractMessage(err, "Failed to load resume"));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const scrollToForm = () => {
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const openForm = () => {
    setFile(null);
    setFileUrl("");
    setFileError("");
    setIsActive(resume ? resume.isActive : true);
    setShowForm(true);
    scrollToForm();
  };

  const closeForm = () => {
    setShowForm(false);
    setFile(null);
    setFileUrl("");
    setFileError("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    if (!selected) {
      setFile(null);
      setFileError("");
      return;
    }
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(selected.type)) {
      setFileError("File must be a PDF, DOC, or DOCX");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (selected.size > 20 * 1024 * 1024) {
      setFileError("File must be smaller than 20 MB");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setFileError("");
    setFile(selected);
    setFileUrl("");
  };

  const clearFile = () => {
    setFile(null);
    setFileError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !fileUrl.trim()) {
      setFileError("Upload a file or provide a URL");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        resumeFile: file,
        fileUrl: fileUrl.trim() || undefined,
        isActive,
      };
      const response = resume
        ? await updateResume(payload)
        : await createResume(payload);
      toast.success(response?.message || "Resume saved successfully");
      closeForm();
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to save resume"));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
    if (!resume) return;
    setToggling(true);
    try {
      const response = await updateResume({ isActive: !resume.isActive });
      toast.success(response?.message || "Resume status updated");
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update status"));
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const response = await deleteResume();
      toast.success(response?.message || "Resume deleted successfully");
      setConfirmDelete(false);
      setResume(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete resume"));
    } finally {
      setDeleting(false);
    }
  };

  const displayUrl = (r: ResumeType) =>
    r.fileCloudinaryUrl && r.fileCloudinaryUrl.trim() !== ""
      ? r.fileCloudinaryUrl
      : r.fileUrl;

  const fileNameFromUrl = (url: string) => {
    if (!url) return "resume.pdf";
    try {
      const clean = url.split("?")[0];
      const parts = clean.split("/");
      return decodeURIComponent(parts[parts.length - 1] || "resume.pdf");
    } catch {
      return "resume.pdf";
    }
  };

  const buildFilename = (r: ResumeType) => {
    const source = fileNameFromUrl(displayUrl(r));
    const ext = source.includes(".") ? source.split(".").pop() || "pdf" : "pdf";
    return `Resume_${r.id}.${ext}`;
  };

  const handleDownload = async () => {
    if (!resume) return;
    setDownloading(true);
    try {
      await downloadFromApi("/resume/download", buildFilename(resume));
    } catch {
      toast.error("Failed to download resume");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="resume-page">
      <div className="resume-header">
        <div className="resume-header-text">
          <h2>Resume</h2>
          <p className="resume-subtitle">
            Upload and manage the resume visitors can view and download
          </p>
        </div>
        {!showForm && (
          <button className="resume-add-btn" onClick={openForm}>
            {resume ? "Replace Resume" : "Upload Resume"}
          </button>
        )}
      </div>

      <div ref={formRef} className="resume-form-anchor">
        {showForm && (
          <form className="resume-form" onSubmit={handleSubmit}>
            <div className="resume-form-header">
              <h3>{resume ? "Replace Resume" : "Upload Resume"}</h3>
              <button
                type="button"
                className="resume-form-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close"
              >
                X
              </button>
            </div>

            <div className="resume-field">
              <label>Resume File (PDF, DOC, DOCX — max 20 MB)</label>
              {file ? (
                <div className="resume-file-selected">
                  <span className="resume-file-name">{file.name}</span>
                  <button
                    type="button"
                    className="resume-file-clear"
                    onClick={clearFile}
                    disabled={saving}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="resume-file-row">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    disabled={saving}
                    id="resume-file-input"
                    className="resume-file-input"
                  />
                  <label htmlFor="resume-file-input" className="resume-file-label">
                    Choose File
                  </label>
                  <span className="resume-file-hint">No file chosen</span>
                </div>
              )}
            </div>

            <div className="resume-field">
              <label>Or paste a direct URL</label>
              <input
                type="url"
                value={fileUrl}
                onChange={(e) => {
                  setFileUrl(e.target.value);
                  if (e.target.value.trim()) {
                    setFile(null);
                    setFileError("");
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }
                }}
                placeholder="https://example.com/resume.pdf"
                disabled={saving || !!file}
              />
              <span className="resume-field-hint">
                Use this only if the file is hosted elsewhere
              </span>
            </div>

            <div className="resume-field resume-field-inline">
              <label className="resume-checkbox-label">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  disabled={saving}
                />
                <span>Set as active resume</span>
              </label>
            </div>

            {fileError && <div className="resume-form-error">{fileError}</div>}

            <div className="resume-form-actions">
              <button
                type="button"
                className="resume-cancel-btn"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>
              <button type="submit" className="resume-submit-btn" disabled={saving}>
                {saving ? <span className="resume-spin" /> : null}
                {saving ? "Saving..." : resume ? "Update Resume" : "Upload Resume"}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="resume-scroll">
        {loading ? (
          <div className="resume-loading">
            <span className="resume-spin" />
            <span>Loading resume...</span>
          </div>
        ) : !resume ? (
          <div className="resume-empty">
            <div className="resume-empty-icon">R</div>
            <p>No resume uploaded yet. Upload one to get started.</p>
            <button className="resume-add-btn" onClick={openForm}>
              Upload Resume
            </button>
          </div>
        ) : (
          <div className="resume-card">
            <div className="resume-card-icon">PDF</div>

            <div className="resume-card-main">
              <div className="resume-card-head">
                <h4>{fileNameFromUrl(displayUrl(resume))}</h4>
                <span
                  className={`resume-pill ${
                    resume.isActive ? "resume-pill-active" : "resume-pill-inactive"
                  }`}
                >
                  {resume.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              {resume.updatedAt && (
                <p className="resume-card-meta">
                  Last updated: {formatDate(resume.updatedAt)}
                </p>
              )}
            </div>

            <div className="resume-card-actions">
              {isSuperAdmin && (
                <button
                  className="resume-action-btn resume-action-primary"
                  onClick={handleDownload}
                  disabled={downloading}
                  title="Download resume"
                >
                  {downloading ? <span className="resume-spin" /> : "Download"}
                </button>
              )}
              <button
                className="resume-action-btn"
                onClick={handleToggleActive}
                disabled={toggling}
                title={resume.isActive ? "Deactivate" : "Activate"}
              >
                {toggling ? <span className="resume-spin" /> : resume.isActive ? "Deactivate" : "Activate"}
              </button>
              {isSuperAdmin && (
                <button
                  className="resume-action-btn resume-action-danger"
                  onClick={() => setConfirmDelete(true)}
                  title="Delete resume"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {confirmDelete && (
        <div className="resume-confirm-overlay" onClick={() => setConfirmDelete(false)}>
          <div className="resume-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this resume?</h4>
            <p>The current resume file will be permanently removed from your portfolio.</p>
            <div className="resume-confirm-actions">
              <button
                className="resume-confirm-cancel"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="resume-confirm-delete"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Resume;