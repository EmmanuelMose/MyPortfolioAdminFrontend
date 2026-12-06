import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./NotFound.css";

const NotFound = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGoHome = () => {
    if (user) {
      navigate("/dashboard", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="nf-page">
      <div className="nf-glow" />
      <div className="nf-card">
        <div className="nf-code">404</div>
        <h1 className="nf-title">Page Not Found</h1>
        <p className="nf-subtitle">
          The page you are looking for does not exist, was removed, or you mistyped the URL.
        </p>
        <div className="nf-actions">
          <button className="nf-btn nf-btn-primary" onClick={handleGoHome}>
            {user ? "Back to Dashboard" : "Go to Home"}
          </button>
          <button
            className="nf-btn nf-btn-secondary"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;