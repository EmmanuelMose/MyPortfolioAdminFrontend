import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ShieldCheck,
  Mail,
  MessageCircle,
  Smartphone,
  ArrowLeft,
  KeyRound,
  Loader2,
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

  const pageRef = useRef<HTMLDivElement | null>(null);
  const submitRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (user && token) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, token, navigate]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isFormField = tag === "input" || tag === "textarea" || tag === "select";
      if (isFormField && e.key === "Enter") {
        e.preventDefault();
        submitRef.current?.click();
        return;
      }
      if (isFormField) return;
      const container = pageRef.current;
      if (!container) return;
      const step = 120;
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          container.scrollBy({ top: step, behavior: "smooth" });
          break;
        case "ArrowUp":
          e.preventDefault();
          container.scrollBy({ top: -step, behavior: "smooth" });
          break;
        case "PageDown":
          e.preventDefault();
          container.scrollBy({ top: container.clientHeight * 0.85, behavior: "smooth" });
          break;
        case "PageUp":
          e.preventDefault();
          container.scrollBy({ top: -container.clientHeight * 0.85, behavior: "smooth" });
          break;
        case "Home":
          e.preventDefault();
          container.scrollTo({ top: 0, behavior: "smooth" });
          break;
        case "End":
          e.preventDefault();
          container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!tempToken) {
    navigate("/login", { replace: true });
    return null;
  }

  const finishLogin = (response: any) => {
    sessionStorage.removeItem("tempToken");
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
  const canSubmit = !verifying && (isRecovery ? code.length >= 6 : code.length === 6);

  return (
    <div className="v2fa-page" ref={pageRef} tabIndex={0}>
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

        <div className="v2fa-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={method === "totp"}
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
            role="tab"
            aria-selected={method === "recovery"}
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
            role="tab"
            aria-selected={method === "email"}
            className={`v2fa-tab ${method === "email" ? "active" : ""}`}
            onClick={() => handleSendOtp("email")}
            disabled={sending}
          >
            {sending && method !== "email" ? (
              <Loader2 size={14} className="v2fa-spin" />
            ) : (
              <Mail size={14} />
            )}
            Email
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={method === "whatsapp"}
            className={`v2fa-tab ${method === "whatsapp" ? "active" : ""}`}
            onClick={() => handleSendOtp("whatsapp")}
            disabled={sending}
          >
            {sending && method !== "whatsapp" ? (
              <Loader2 size={14} className="v2fa-spin" />
            ) : (
              <MessageCircle size={14} />
            )}
            WhatsApp
          </button>
        </div>

        <label className="v2fa-label" htmlFor="v2fa-code">
          {method === "totp" && "Enter the 6-digit code from your authenticator app"}
          {method === "recovery" && "Enter one of your saved recovery codes"}
          {method === "email" && "Enter the 6-digit code sent to your email"}
          {method === "whatsapp" && "Enter the 6-digit code sent to your WhatsApp"}
        </label>

        <input
          id="v2fa-code"
          type="text"
          inputMode={isRecovery ? "text" : "numeric"}
          autoComplete="one-time-code"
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
          aria-label="Verification code"
        />

        <button
          ref={submitRef}
          type="button"
          className="v2fa-submit"
          onClick={handleVerify}
          disabled={!canSubmit}
        >
          {verifying ? (
            <>
              <Loader2 size={15} className="v2fa-spin" />
              Verifying...
            </>
          ) : (
            "Verify & Continue"
          )}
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
          <p className="v2fa-recovery-note">
            Recovery codes are single-use. If you've lost them, you'll need to reset
            them from the Security page after signing in.
          </p>
        )}
      </div>
    </div>
  );
};

export default Verify2FA;