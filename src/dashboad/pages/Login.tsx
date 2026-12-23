import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  loginUser,
  loginWithTotpOnly,
  sendOtpForTotpLogin,
  verifyOtpForTotpLogin,
} from "../../Features/auth/auth";
import { useAuth } from "../../context/AuthContext";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowLeft,
  ShieldCheck,
  MessageCircle,
  Loader2,
} from "lucide-react";
import loginHero from "../../assets/images/login-hero.jpg";
import "./Login.css";

type LoginForm = { email: string; password: string };
type TotpStep = "code" | "channel" | "otp";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState<"password" | "totp">("password");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [totpCode, setTotpCode] = useState("");
  const [totpTempToken, setTotpTempToken] = useState<string>("");
  const [totpStep, setTotpStep] = useState<TotpStep>("code");
  const [otpChannel, setOtpChannel] = useState<"email" | "whatsapp">("email");
  const [otpCode, setOtpCode] = useState("");
  const [sending, setSending] = useState(false);
  const pageRef = useRef<HTMLDivElement | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<LoginForm>({
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isFormField = tag === "input" || tag === "textarea" || tag === "select";
      if (isFormField) return;
      const container = pageRef.current;
      if (!container) return;
      const step = 100;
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

  const resetTotpFlow = () => {
    setTotpCode("");
    setTotpTempToken("");
    setTotpStep("code");
    setOtpCode("");
  };

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      const response = await loginUser(data);
      if (response.requiresTotp) {
        sessionStorage.setItem("tempToken", response.tempToken);
        toast.success("Verify your identity to continue");
        navigate("/login/verify-2fa");
        return;
      }
      login(response.user, response.token);
      toast.success("Welcome back");
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      const status = err?.response?.status;
      const serverMessage = err?.response?.data?.message;
      const message =
        serverMessage ||
        (status === 400 || status === 401
          ? "Invalid email or password"
          : err?.message || "Login failed. Please try again.");
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const submitTotpCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCode.trim()) {
      toast.error("Enter your authenticator or recovery code");
      return;
    }
    setLoading(true);
    try {
      const response = await loginWithTotpOnly({ code: totpCode.trim() });
      if (response.requiresOtp) {
        setTotpTempToken(response.tempToken);
        setTotpStep("channel");
        toast.success(response.message || "Code verified. Choose a channel.");
        return;
      }
      login(response.user, response.token);
      toast.success("Welcome back");
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Invalid code");
    } finally {
      setLoading(false);
    }
  };

  const chooseChannel = async (channel: "email" | "whatsapp") => {
    setSending(true);
    try {
      await sendOtpForTotpLogin({ tempToken: totpTempToken, channel });
      setOtpChannel(channel);
      setTotpStep("otp");
      setOtpCode("");
      toast.success(channel === "email" ? "OTP sent to your email" : "OTP sent via WhatsApp");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to send OTP");
    } finally {
      setSending(false);
    }
  };

  const submitOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      toast.error("Enter the 6-digit code");
      return;
    }
    setLoading(true);
    try {
      const response = await verifyOtpForTotpLogin({
        tempToken: totpTempToken,
        code: otpCode,
        channel: otpChannel,
      });
      login(response.user, response.token);
      toast.success("Welcome back");
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" ref={pageRef} tabIndex={0}>
      <div className="login-glow" />
      <div className="login-wrapper">
        <div className="login-image-side">
          <img src={loginHero} alt="Admin portal" className="login-image" />
          <div className="login-image-overlay" />
          <div className="login-image-text">
            <h1>
              Welcome to <span>Admin Panel</span>
            </h1>
          </div>
        </div>

        <div className="login-form-side">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="login-back-btn"
          >
            <ArrowLeft size={14} />
            Back to Home
          </button>

          {mode === "password" && (
            <form onSubmit={handleSubmit(onSubmit)} className="login-form" noValidate>
              <div className="login-form-group">
                <label htmlFor="email">Email Address</label>
                <div className={`login-input-wrapper ${errors.email ? "has-error" : ""}`}>
                  <Mail className="login-input-icon" size={14} />
                  <input
                    type="email"
                    id="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter a valid email address",
                      },
                    })}
                    onBlur={() => trigger("email")}
                  />
                </div>
                {errors.email && (
                  <span className="login-error-text" role="alert">
                    {errors.email.message}
                  </span>
                )}
              </div>

              <div className="login-form-group">
                <label htmlFor="password">Password</label>
                <div className={`login-input-wrapper ${errors.password ? "has-error" : ""}`}>
                  <Lock className="login-input-icon" size={14} />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters",
                      },
                    })}
                    onBlur={() => trigger("password")}
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {errors.password && (
                  <span className="login-error-text" role="alert">
                    {errors.password.message}
                  </span>
                )}
              </div>

              <div className="login-options">
                <label className="login-remember">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" className="login-forgot">
                  Forgot Password?
                </Link>
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={14} className="login-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>

              <button
                type="button"
                className="login-alt-btn"
                onClick={() => {
                  resetTotpFlow();
                  setMode("totp");
                }}
              >
                <ShieldCheck size={13} />
                Forgot password? Sign in with authenticator
              </button>

              <p className="login-register">
                Don&apos;t have an account? <Link to="/register">Register here</Link>
              </p>
            </form>
          )}

          {mode === "totp" && totpStep === "code" && (
            <form onSubmit={submitTotpCode} className="login-form" noValidate>
              <div className="login-form-group">
                <label htmlFor="totp">Authenticator or Recovery Code</label>
                <div className="login-input-wrapper">
                  <ShieldCheck className="login-input-icon" size={14} />
                  <input
                    type="text"
                    id="totp"
                    placeholder="6-digit code or recovery code"
                    maxLength={8}
                    autoComplete="one-time-code"
                    value={totpCode}
                    onChange={(e) =>
                      setTotpCode(e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())
                    }
                  />
                </div>
                <span className="login-hint-text">
                  You will then receive a second code on email or WhatsApp to finish signing in.
                </span>
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={14} className="login-spin" />
                    Verifying...
                  </>
                ) : (
                  "Continue"
                )}
              </button>

              <button
                type="button"
                className="login-alt-btn"
                onClick={() => {
                  resetTotpFlow();
                  setMode("password");
                }}
              >
                <ArrowLeft size={13} />
                Back to password login
              </button>
            </form>
          )}

          {mode === "totp" && totpStep === "channel" && (
            <div className="login-form" style={{ gap: "0.7rem" }}>
              <p className="login-channel-text">
                Choose where to receive your second code
              </p>

              <button
                type="button"
                className="btn-primary"
                disabled={sending}
                onClick={() => chooseChannel("email")}
              >
                {sending ? (
                  <Loader2 size={14} className="login-spin" />
                ) : (
                  <Mail size={14} />
                )}
                {sending ? "Sending..." : "Send code to Email"}
              </button>

              <button
                type="button"
                className="btn-primary"
                disabled={sending}
                onClick={() => chooseChannel("whatsapp")}
              >
                {sending ? (
                  <Loader2 size={14} className="login-spin" />
                ) : (
                  <MessageCircle size={14} />
                )}
                {sending ? "Sending..." : "Send code via WhatsApp"}
              </button>

              <button
                type="button"
                className="login-alt-btn"
                onClick={() => {
                  resetTotpFlow();
                  setMode("password");
                }}
              >
                <ArrowLeft size={13} />
                Cancel
              </button>
            </div>
          )}

          {mode === "totp" && totpStep === "otp" && (
            <form onSubmit={submitOtp} className="login-form" noValidate>
              <div className="login-form-group">
                <label htmlFor="otp">
                  {otpChannel === "email"
                    ? "Enter the code sent to your email"
                    : "Enter the code sent to your WhatsApp"}
                </label>
                <div className="login-input-wrapper">
                  <Lock className="login-input-icon" size={14} />
                  <input
                    type="text"
                    id="otp"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="______"
                    className="login-otp-input"
                  />
                </div>
                <span className="login-hint-text">
                  The code expires in 5 minutes.
                </span>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={loading || otpCode.length !== 6}
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="login-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify & Sign In"
                )}
              </button>

              <button
                type="button"
                className="login-alt-btn"
                onClick={() => chooseChannel(otpChannel)}
                disabled={sending}
              >
                {sending ? "Sending..." : "Resend code"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;