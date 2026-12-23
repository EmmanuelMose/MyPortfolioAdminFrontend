import { useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, Loader2, Copy, Check, KeyRound, QrCode, Download } from "lucide-react";
import { setupTotp, verifyTotpSetup } from "../../../Features/auth/auth";
import "./Security.css";

const Security = () => {
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [manualKey, setManualKey] = useState("");
  const [code, setCode] = useState("");
  const [result, setResult] = useState<{ secret: string; backupCodes: string[] } | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedBackup, setCopiedBackup] = useState(false);

  const startSetup = async () => {
    setLoading(true);
    try {
      const response = await setupTotp();
      setQrCode(response.qrCode);
      setManualKey(response.manualKey);
      setResult(null);
      setCode("");
      toast.success("Scan the QR code with your authenticator app");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to start TOTP setup");
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (code.length !== 6) {
      toast.error("Enter the 6-digit code from your app");
      return;
    }

    setVerifying(true);
    try {
      const response = await verifyTotpSetup(code);
      setResult({
        secret: response.secret,
        backupCodes: response.backupCodes || [],
      });
      toast.success("TOTP verified. Copy the values below into .env and restart.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Invalid code");
    } finally {
      setVerifying(false);
    }
  };

  const copySecret = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.secret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const copyBackupCodes = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.backupCodes.join("\n"));
    setCopiedBackup(true);
    setTimeout(() => setCopiedBackup(false), 2000);
  };

  const downloadBackupCodes = () => {
    if (!result) return;
    const content = `PORTFOLIO ADMIN BACKUP CODES\nGenerated on: ${new Date().toLocaleString()}\n\nKeep these codes safe. Each code can be used only once.\n\n${result.backupCodes.join("\n")}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio-admin-backup-codes.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="security-page">
      <div className="security-header">
        <div>
          <h2>Super Admin Security</h2>
          <p className="security-subtitle">
            Configure TOTP two-factor authentication and generate backup codes.
          </p>
        </div>
      </div>

      <div className="security-scroll">
        <div className="security-card">
          <div className="security-card-head">
            <div className="security-icon">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3>Authenticator App (TOTP)</h3>
              <p>Use Google Authenticator, Authy, or any TOTP-compatible app.</p>
            </div>
          </div>

          {!qrCode && !result && (
            <button
              className="security-primary-btn"
              onClick={startSetup}
              disabled={loading}
            >
              {loading ? <Loader2 size={14} className="security-spin" /> : <QrCode size={14} />}
              {loading ? "Generating..." : "Generate QR Code"}
            </button>
          )}

          {qrCode && !result && (
            <div className="security-setup-body">
              <div className="security-qr-wrap">
                <img src={qrCode} alt="TOTP QR Code" className="security-qr" />
              </div>

              <div className="security-manual">
                <p className="security-manual-label">Or enter this key manually:</p>
                <code className="security-manual-key">{manualKey}</code>
              </div>

              <div className="security-verify-block">
                <label>Enter the 6-digit code shown in your app</label>
                <div className="security-code-row">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="______"
                    className="security-code-input"
                    disabled={verifying}
                  />
                  <button
                    className="security-primary-btn"
                    onClick={verifyCode}
                    disabled={verifying || code.length !== 6}
                  >
                    {verifying ? <Loader2 size={14} className="security-spin" /> : <KeyRound size={14} />}
                    {verifying ? "Verifying..." : "Verify"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {result && (
            <div className="security-result">
              <div className="security-warning">
                These values are shown once. Copy them into your <code>.env</code> and restart the server.
              </div>

              <div className="security-result-block">
                <div className="security-result-head">
                  <h4>SUPER_ADMIN_TOTP_SECRET</h4>
                  <button className="security-copy-btn" onClick={copySecret}>
                    {copiedSecret ? <Check size={13} /> : <Copy size={13} />}
                    {copiedSecret ? "Copied" : "Copy"}
                  </button>
                </div>
                <code className="security-result-code">{result.secret}</code>
              </div>

              <div className="security-result-block">
                <div className="security-result-head">
                  <h4>SUPER_ADMIN_BACKUP_CODES</h4>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button className="security-copy-btn" onClick={copyBackupCodes}>
                      {copiedBackup ? <Check size={13} /> : <Copy size={13} />}
                      {copiedBackup ? "Copied" : "Copy"}
                    </button>
                    <button className="security-copy-btn" onClick={downloadBackupCodes}>
                      <Download size={13} />
                      Download
                    </button>
                  </div>
                </div>
                <div className="security-backup-grid">
                  {result.backupCodes.map((c) => (
                    <span key={c} className="security-backup-code">{c}</span>
                  ))}
                </div>
              </div>

              <ol className="security-steps">
                <li>Open <code>.env</code> on the server.</li>
                <li>Set <code>SUPER_ADMIN_TOTP_SECRET</code> to the value above.</li>
                <li>Set <code>SUPER_ADMIN_BACKUP_CODES</code> to the comma-joined values above.</li>
                <li>Set <code>SUPER_ADMIN_TOTP_ENABLED=true</code>.</li>
                <li>Restart the backend server.</li>
              </ol>

              <div className="security-warning" style={{ marginTop: "1rem" }}>
                After restarting, the next login will require the authenticator. Keep your
                recovery codes somewhere safe — you can also use them to sign in from the
                login page in case you lose access to your authenticator.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Security;