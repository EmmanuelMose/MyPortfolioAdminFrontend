import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { verifyResetCode, resetPassword } from "../../Features/auth/auth";
import { Eye, EyeOff, Lock, Mail, Key, ArrowLeft, Loader2 } from "lucide-react";
import "./ResetPassword.css";

type ResetForm = {
  email: string;
  code: string;
  newPassword: string;
};

const ResetPassword = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const pageRef = useRef<HTMLDivElement | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
  } = useForm<ResetForm>({
    mode: "onTouched",
    defaultValues: { email: "", code: "", newPassword: "" },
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

  const onSubmit = async (data: ResetForm) => {
    setLoading(true);
    try {
      await verifyResetCode(data.email, data.code);
      await resetPassword(data.email, data.newPassword);
      toast.success("Password reset successfully");
      navigate("/login");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  const handleBlurField = async (field: keyof ResetForm) => {
    await trigger(field);
  };

  return (
    <div className="reset-page" ref={pageRef} tabIndex={0}>
      <div className="reset-glow" />
      <div className="reset-wrapper">
        <div className="reset-card">
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="reset-back-btn"
          >
            <ArrowLeft size={14} />
            Back to Login
          </button>

          <div className="reset-header">
            <h2 className="reset-title">Reset Password</h2>
            <p className="reset-subtitle">Enter your details to reset your password</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="reset-form" noValidate>
            <div className="reset-form-group">
              <label htmlFor="email">Email Address</label>
              <div className={`reset-input-wrapper ${errors.email ? "has-error" : ""}`}>
                <Mail className="reset-input-icon" size={14} />
                <input
                  type="email"
                  id="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email",
                    },
                  })}
                  onBlur={() => handleBlurField("email")}
                />
              </div>
              {errors.email && (
                <span className="reset-error-text" role="alert">
                  {errors.email.message}
                </span>
              )}
            </div>

            <div className="reset-form-group">
              <label htmlFor="code">6-Digit Code</label>
              <div className={`reset-input-wrapper ${errors.code ? "has-error" : ""}`}>
                <Key className="reset-input-icon" size={14} />
                <input
                  type="text"
                  id="code"
                  placeholder="000000"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  {...register("code", {
                    required: "Code is required",
                    pattern: { value: /^\d{6}$/, message: "Enter a 6-digit code" },
                  })}
                  onBlur={() => handleBlurField("code")}
                />
              </div>
              {errors.code && (
                <span className="reset-error-text" role="alert">
                  {errors.code.message}
                </span>
              )}
            </div>

            <div className="reset-form-group">
              <label htmlFor="newPassword">New Password</label>
              <div className={`reset-input-wrapper ${errors.newPassword ? "has-error" : ""}`}>
                <Lock className="reset-input-icon" size={14} />
                <input
                  type={showPassword ? "text" : "password"}
                  id="newPassword"
                  placeholder="New password"
                  autoComplete="new-password"
                  {...register("newPassword", {
                    required: "Password is required",
                    minLength: { value: 8, message: "At least 8 characters" },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
                      message: "Include upper, lower & number",
                    },
                  })}
                  onBlur={() => handleBlurField("newPassword")}
                />
                <button
                  type="button"
                  className="reset-password-toggle"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {errors.newPassword && (
                <span className="reset-error-text" role="alert">
                  {errors.newPassword.message}
                </span>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={14} className="reset-spin" />
                  Resetting...
                </>
              ) : (
                "Reset Password"
              )}
            </button>

            <p className="reset-login">
              Remember your password? <Link to="/login">Sign in</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;