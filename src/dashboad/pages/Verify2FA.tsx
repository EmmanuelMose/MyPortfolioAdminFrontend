import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ShieldCheck, KeyRound, ArrowLeft, Loader2 } from "lucide-react";
import { verifyTotp } from "../../Features/auth/auth";
import { useAuth } from "../../context/AuthContext";
import "./Verify2FA.css";

type Method = "totp" | "recovery";

const Verify2FA = () => {
  const navigate = useNavigate();
  const { login, user, token } = useAuth();
  const tempToken = sessionStorage.getItem("tempToken");

  const [method, setMethod] = useState<Method>("totp");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const submitRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (user && token) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, token, navigate]);

  useEffect(() => {
    if (!tempToken && !(user && token)) {
      navigate("/login", { replace: true });
    }
  }, [tempToken, user, token, navigate]);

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

  const handleVerify = async () => {
    if (!code.trim()) {
      toast.error("Enter the code");
      return;
    }

    setVerifying(true);
    try {
      const response = await verifyTotp({ tempToken: tempToken as string, code: code.trim() });
      sessionStorage.removeItem("tempToken");
      login(response.user, response.token);
      if (response.message) toast.success(response.message);
      else toast.success("Welcome back");
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      const message = err?.response?.data?.message || "Invalid code";
      toast.error(message);
      setVerifying(false);
    }
  };

  const isRecovery = method === "recovery";
  const maxLen = isRecovery ? 8 : 6;
  const canSubmit = !verifying && (isRecovery ? code.length >= 6 : code.length === 6);

  if (!tempToken) return null;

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
          Confirm your identity with an authenticator code or one of your saved recovery codes.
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
            <ShieldCheck size={14} />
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
        </div>

        <label className="v2fa-label" htmlFor="v2fa-code">
          {method === "totp" && "Enter the 6-digit code from your authenticator app"}
          {method === "recovery" && "Enter one of your saved recovery codes"}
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