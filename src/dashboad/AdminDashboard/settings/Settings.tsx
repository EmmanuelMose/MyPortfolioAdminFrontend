import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  listSettings,
  bulkUpdateSettings,
  deleteSetting,
  type Setting,
} from "../../../Features/settings/settings";
import "./Settings.css";

type FieldDef = {
  key: string;
  label: string;
  description: string;
  placeholder: string;
  multiline?: boolean;
  required?: boolean;
  type?: "text" | "number" | "toggle" | "email" | "phone";
  maxLength?: number;
  publicVisible?: boolean;
};

const KNOWN_FIELDS: FieldDef[] = [
  {
    key: "site_title",
    label: "Site Title",
    description: "Shown in the browser tab and site header",
    placeholder: "Emmanuel Guru Portfolio",
    required: true,
    publicVisible: true,
    maxLength: 120,
  },
  {
    key: "site_description",
    label: "Site Description",
    description: "SEO meta description used by search engines and social previews",
    placeholder: "Portfolio of Emmanuel Guru — full-stack developer...",
    multiline: true,
    publicVisible: true,
    maxLength: 300,
  },
  {
    key: "contact_email",
    label: "Contact Email",
    description: "Public email address shown on the contact section",
    placeholder: "hello@example.com",
    type: "email",
    publicVisible: true,
    maxLength: 120,
  },
  {
    key: "contact_phone",
    label: "Contact Phone",
    description: "Public phone number displayed on the site",
    placeholder: "+254712345678",
    type: "phone",
    publicVisible: true,
    maxLength: 40,
  },
  {
    key: "super_admin_whatsapp",
    label: "Super Admin WhatsApp",
    description: "WhatsApp number used for OTP and direct chat with visitors",
    placeholder: "+254712345678",
    type: "phone",
    maxLength: 40,
  },
  {
    key: "footer_copyright",
    label: "Footer Copyright",
    description: "Copyright text shown at the bottom of every public page",
    placeholder: "© 2026 Emmanuel Guru. All rights reserved.",
    multiline: true,
    publicVisible: true,
    maxLength: 200,
  },
  {
    key: "max_admin_limit",
    label: "Maximum Admin Limit",
    description: "Maximum number of invited + registered admins allowed",
    placeholder: "5",
    type: "number",
  },
  {
    key: "maintenance_mode",
    label: "Maintenance Mode",
    description: "When ON, the public site shows a maintenance notice",
    placeholder: "false",
    type: "toggle",
  },
];

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const Settings = () => {
  const [values, setValues] = useState<Record<string, string>>({});
  const [originalValues, setOriginalValues] = useState<Record<string, string>>({});
  const [customSettings, setCustomSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Setting | null>(null);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listSettings();
      if (response?.success && Array.isArray(response.data)) {
        const all: Setting[] = response.data;
        const map: Record<string, string> = {};
        all.forEach((s) => {
          map[s.settingKey] = s.settingValue;
        });
        setValues(map);
        setOriginalValues(map);

        const knownKeys = new Set(KNOWN_FIELDS.map((f) => f.key));
        setCustomSettings(all.filter((s) => !knownKeys.has(s.settingKey)));
      } else {
        toast.error("Unexpected response from server");
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load settings"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const changedEntries = () => {
    const allKeys = new Set([...Object.keys(values), ...Object.keys(originalValues)]);
    const changes: { key: string; value: string }[] = [];
    for (const key of allKeys) {
      const v = values[key] || "";
      const o = originalValues[key] || "";
      if (v !== o) changes.push({ key, value: v });
    }
    return changes;
  };

  const dirtyChanges = changedEntries();
  const isDirty = dirtyChanges.length > 0;

  const handleSave = async () => {
    if (dirtyChanges.length === 0) {
      toast.error("No changes to save");
      return;
    }
    setSaving(true);
    try {
      const response = await bulkUpdateSettings(dirtyChanges);
      toast.success(response?.message || "Settings saved successfully");
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to save settings"));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setValues({ ...originalValues });
    toast.success("Changes discarded");
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeletingKey(confirmDelete.settingKey);
    try {
      const response = await deleteSetting(confirmDelete.settingKey);
      toast.success(response?.message || "Setting deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete setting"));
    } finally {
      setDeletingKey(null);
    }
  };

  const handleAddCustom = async () => {
    const key = newKey.trim();
    const value = newValue.trim();
    if (!key) {
      toast.error("Enter a setting key");
      return;
    }
    if (!/^[a-z0-9_]+$/i.test(key)) {
      toast.error("Key may only contain letters, numbers, and underscores");
      return;
    }
    if (originalValues[key] !== undefined) {
      toast.error("This key already exists");
      return;
    }
    setSaving(true);
    try {
      const response = await bulkUpdateSettings([{ key, value }]);
      toast.success(response?.message || "Setting added");
      setNewKey("");
      setNewValue("");
      setShowAddForm(false);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to add setting"));
    } finally {
      setSaving(false);
    }
  };

  const publicSettingCount = KNOWN_FIELDS.filter((f) => f.publicVisible).length;

  if (loading) {
    return (
      <div className="settings-page">
        <div className="settings-loading">
          <span className="settings-spin" />
          <span>Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div className="settings-header-text">
          <h2>Settings</h2>
          <p className="settings-subtitle">
            Configure public site metadata, contact info, and admin limits
          </p>
        </div>
        <div className="settings-header-actions">
          {isDirty && (
            <span className="settings-dirty-chip">
              {dirtyChanges.length} unsaved change{dirtyChanges.length === 1 ? "" : "s"}
            </span>
          )}
          {isDirty && (
            <button
              className="settings-cancel-btn"
              onClick={handleReset}
              disabled={saving}
            >
              Discard
            </button>
          )}
          <button
            className="settings-save-btn"
            onClick={handleSave}
            disabled={saving || !isDirty}
          >
            {saving ? <span className="settings-spin settings-spin-dark" /> : null}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="settings-scroll">
        <div className="settings-info-banner">
          <div className="settings-info-row">
            <span className="settings-info-label">Known fields</span>
            <span className="settings-info-value">{KNOWN_FIELDS.length}</span>
          </div>
          <div className="settings-info-row">
            <span className="settings-info-label">Publicly visible</span>
            <span className="settings-info-value">{publicSettingCount}</span>
          </div>
          <div className="settings-info-row">
            <span className="settings-info-label">Custom settings</span>
            <span className="settings-info-value">{customSettings.length}</span>
          </div>
          <div className="settings-info-row">
            <span className="settings-info-label">Total stored</span>
            <span className="settings-info-value">
              {new Set([...Object.keys(values), ...Object.keys(originalValues)]).size}
            </span>
          </div>
        </div>

        <section className="settings-section">
          <div className="settings-section-head">
            <h3 className="settings-section-title">
              General <span>{KNOWN_FIELDS.length}</span>
            </h3>
            <span className="settings-section-note">
              Changes affect the public portfolio in real time
            </span>
          </div>
          <div className="settings-grid">
            {KNOWN_FIELDS.map((field) => {
              const value = values[field.key] || "";
              const original = originalValues[field.key] || "";
              const changed = value !== original;
              const charCount = value.length;
              const maxLength = field.maxLength;
              const isToggle = field.type === "toggle";
              const isNumber = field.type === "number";
              const toggleOn = value === "true";

              return (
                <div
                  key={field.key}
                  className={`settings-field ${
                    changed ? "settings-field-changed" : ""
                  } ${isToggle ? "settings-field-toggle" : ""}`}
                >
                  <div className="settings-field-head">
                    <label className="settings-label">
                      {field.label}
                      {field.required && <span className="settings-required">*</span>}
                    </label>
                    <div className="settings-field-badges">
                      {field.publicVisible && (
                        <span className="settings-badge settings-badge-public">Public</span>
                      )}
                      {changed && (
                        <span className="settings-badge settings-badge-changed">Edited</span>
                      )}
                    </div>
                  </div>

                  {isToggle ? (
                    <button
                      type="button"
                      className={`settings-toggle ${toggleOn ? "settings-toggle-on" : ""}`}
                      onClick={() =>
                        handleChange(field.key, toggleOn ? "false" : "true")
                      }
                      disabled={saving}
                      aria-pressed={toggleOn}
                    >
                      <span className="settings-toggle-track">
                        <span className="settings-toggle-thumb" />
                      </span>
                      <span className="settings-toggle-label">
                        {toggleOn ? "Enabled" : "Disabled"}
                      </span>
                    </button>
                  ) : field.multiline ? (
                    <textarea
                      value={value}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      disabled={saving}
                      rows={3}
                      maxLength={maxLength}
                    />
                  ) : (
                    <input
                      type={isNumber ? "number" : field.type === "email" ? "email" : "text"}
                      value={value}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      disabled={saving}
                      maxLength={maxLength}
                      min={isNumber ? 1 : undefined}
                    />
                  )}

                  <div className="settings-field-foot">
                    <span className="settings-hint">{field.description}</span>
                    {maxLength && !isToggle && (
                      <span
                        className={`settings-counter ${
                          charCount > maxLength * 0.9 ? "settings-counter-warn" : ""
                        }`}
                      >
                        {charCount}/{maxLength}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="settings-section">
          <div className="settings-section-head">
            <h3 className="settings-section-title">
              Custom Settings <span>{customSettings.length}</span>
            </h3>
            {!showAddForm && (
              <button
                className="settings-add-btn"
                onClick={() => setShowAddForm(true)}
              >
                Add Setting
              </button>
            )}
          </div>

          {showAddForm && (
            <div className="settings-add-form">
              <div className="settings-add-grid">
                <div className="settings-field">
                  <label className="settings-label">Key</label>
                  <input
                    type="text"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    placeholder="my_custom_setting"
                    disabled={saving}
                    maxLength={120}
                  />
                  <span className="settings-hint">
                    Letters, numbers, underscores only
                  </span>
                </div>
                <div className="settings-field">
                  <label className="settings-label">Value</label>
                  <input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="Some value"
                    disabled={saving}
                    maxLength={1000}
                  />
                  <span className="settings-hint">Up to 1000 characters</span>
                </div>
              </div>
              <div className="settings-add-actions">
                <button
                  className="settings-cancel-btn"
                  onClick={() => {
                    setShowAddForm(false);
                    setNewKey("");
                    setNewValue("");
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  className="settings-save-btn"
                  onClick={handleAddCustom}
                  disabled={saving}
                >
                  {saving ? <span className="settings-spin settings-spin-dark" /> : null}
                  {saving ? "Adding..." : "Add"}
                </button>
              </div>
            </div>
          )}

          {customSettings.length === 0 ? (
            <div className="settings-empty">
              No custom settings yet. Add one above to store arbitrary configuration.
            </div>
          ) : (
            <div className="settings-custom-list">
              {customSettings.map((s) => {
                const value = values[s.settingKey] || "";
                const changed = value !== (originalValues[s.settingKey] || "");
                return (
                  <div
                    className={`settings-custom-item ${
                      changed ? "settings-custom-item-changed" : ""
                    }`}
                    key={s.settingKey}
                  >
                    <div className="settings-custom-key">
                      <span className="settings-custom-key-text">{s.settingKey}</span>
                      {changed && <span className="settings-custom-badge">Edited</span>}
                    </div>
                    <div className="settings-custom-value">
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => handleChange(s.settingKey, e.target.value)}
                        placeholder="Value"
                        disabled={saving}
                      />
                    </div>
                    <button
                      className="settings-delete-btn"
                      onClick={() => setConfirmDelete(s)}
                      disabled={saving || deletingKey === s.settingKey}
                      title="Delete setting"
                    >
                      Delete
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {confirmDelete && (
        <div
          className="settings-confirm-overlay"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="settings-confirm-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Delete this setting?</h4>
            <p>
              Setting <strong>{confirmDelete.settingKey}</strong> will be permanently
              removed. Its current value is{" "}
              <strong>{confirmDelete.settingValue || "(empty)"}</strong>.
            </p>
            <div className="settings-confirm-actions">
              <button
                className="settings-confirm-cancel"
                onClick={() => setConfirmDelete(null)}
                disabled={!!deletingKey}
              >
                Cancel
              </button>
              <button
                className="settings-confirm-delete"
                onClick={handleDelete}
                disabled={!!deletingKey}
              >
                {deletingKey ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;