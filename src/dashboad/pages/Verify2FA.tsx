import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ShieldCheck,
  Mail,
  MessageCircle,
  Smartphone,
  ArrowLeft,
  KeyRound,
} from "lucide-react";
import { verifyTotp, sendEmailOtp, sendWhatsAppOtp, verifyOtp } from "../../Features/auth/auth";
import { useAuth } from "../../context/AuthContext";
import "./Verify2FA.css";

type Method = "totp" | "recovery" | "email" | "whatsapp";

const Verify2FA = () => {
  const navigate = useNavigate();
  const { login, user, token } = useAuth();
  const tempToken = sessionStorage.getItem("tempToken");

  const [method, setMethod] = useState<Method>("totp");
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  // This is the magic fix. As soon as AuthContext finishes updating the state,
  // this effect fires and safely navigates to the dashboard.
  useEffect(() => {
    if (user && token) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, token, navigate]);

  if (!tempToken) {
    navigate("/login", { replace: true });
    return null;
  }

  const finishLogin = (response: any) => {
    sessionStorage.removeItem("tempToken");
    // We call login() and let the useEffect above handle the routing
    login(response.user, response.token);
    toast.success(response.message || "Welcome back");
  };

  const handleVerify = async () => {
    if (!code.trim()) {
      toast.error("Enter the code");
      return;
    }

    setVerifying(true);
    try {
      if (method === "totp" || method === "recovery") {
        const response = await verifyTotp({ tempToken, code: code.trim() });
        finishLogin(response);
      } else {
        const response = await verifyOtp({
          tempToken,
          code: code.trim(),
          channel: method,
        });
        finishLogin(response);
      }
    } catch (err: any) {
      const message = err?.response?.data?.message || "Invalid code";
      toast.error(message);
      setVerifying(false);
    }
  };

  const handleSendOtp = async (channel: "email" | "whatsapp") => {
    setSending(true);
    try {
      if (channel === "email") {
        await sendEmailOtp({ tempToken });
      } else {
        await sendWhatsAppOtp({ tempToken });
      }
      setMethod(channel);
      setCode("");
      toast.success(
        channel === "email" ? "OTP sent to your email" : "OTP sent via WhatsApp"
      );
    } catch (err: any) {
      const message = err?.response?.data?.message || "Failed to send OTP";
      toast.error(message);
    } finally {
      setSending(false);
    }
  };

  const isRecovery = method === "recovery";
  const maxLen = isRecovery ? 8 : 6;

  return (
    <div className="v2fa-page">
      <div className="v2fa-card">
        <button
          type="button"
          className="v2fa-back"
          onClick={() => {
            sessionStorage.removeItem("tempToken");
            navigate("/login", { replace: true });
          }}
        >
          <ArrowLeft size={14} />
          Back to login
        </button>

        <div className="v2fa-icon">
          <ShieldCheck size={28} />
        </div>

        <h2>Two-Factor Verification</h2>
        <p className="v2fa-subtitle">
          Confirm your identity with an authenticator code, a recovery code, or a one-time code.
        </p>

        <div className="v2fa-tabs">
          <button
            type="button"
            className={`v2fa-tab ${method === "totp" ? "active" : ""}`}
            onClick={() => {
              setMethod("totp");
              setCode("");
            }}
          >
            <Smartphone size={14} />
            Authenticator
          </button>
          <button
            type="button"
            className={`v2fa-tab ${method === "recovery" ? "active" : ""}`}
            onClick={() => {
              setMethod("recovery");
              setCode("");
            }}
          >
            <KeyRound size={14} />
            Recovery
          </button>
          <button
            type="button"
            className={`v2fa-tab ${method === "email" ? "active" : ""}`}
            onClick={() => handleSendOtp("email")}
            disabled={sending}
          >
            <Mail size={14} />
            Email
          </button>
          <button
            type="button"
            className={`v2fa-tab ${method === "whatsapp" ? "active" : ""}`}
            onClick={() => handleSendOtp("whatsapp")}
            disabled={sending}
          >
            <MessageCircle size={14} />
            WhatsApp
          </button>
        </div>

        <label className="v2fa-label">
          {method === "totp" && "Enter the 6-digit code from your authenticator app"}
          {method === "recovery" && "Enter one of your saved recovery codes"}
          {method === "email" && "Enter the 6-digit code sent to your email"}
          {method === "whatsapp" && "Enter the 6-digit code sent to your WhatsApp"}
        </label>

        <input
          type="text"
          inputMode={isRecovery ? "text" : "numeric"}
          maxLength={maxLen}
          value={code}
          onChange={(e) =>
            setCode(
              isRecovery
                ? e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
                : e.target.value.replace(/\D/g, "")
            )
          }
          placeholder={isRecovery ? "XXXXXXXX" : "______"}
          className="v2fa-code-input"
          disabled={verifying}
        />

        <button
          type="button"
          className="v2fa-submit"
          onClick={handleVerify}
          disabled={verifying || (method !== "recovery" && code.length !== 6)}
        >
          {verifying ? "Verifying..." : "Verify & Continue"}
        </button>

        {(method === "email" || method === "whatsapp") && (
          <button
            type="button"
            className="v2fa-resend"
            onClick={() => handleSendOtp(method as "email" | "whatsapp")}
            disabled={sending}
          >
            {sending ? "Sending..." : "Resend code"}
          </button>
        )}

        {isRecovery && (
          <p
            style={{
              marginTop: "0.85rem",
              fontSize: "0.72rem",
              color: "#8a8a8a",
              textAlign: "center",
              lineHeight: 1.6,
            }}
          >
            Recovery codes are single-use. If you've lost them, you'll need to reset
            them from the Security page after signing in.
          </p>
        )}
      </div>
    </div>
  );
};

export default Verify2FA;