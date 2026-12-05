import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react";

export type User = {
  id: number;
  email: string;
  role: "super_admin" | "admin";
  canApproveDownloads: boolean;
  firstName?: string;
  middleName?: string | null;
  lastName?: string;
  phoneNumber?: string;
  isActive?: boolean;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  login: (userData: User, token: string) => void;
  logout: () => void;
  sessionExpired: boolean;
  clearSessionExpired: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const INACTIVITY_LIMIT_MS = 5 * 60 * 1000;
const ACTIVITY_EVENTS = ["mousemove", "mousedown", "keydown", "touchstart", "scroll"];

const readStoredUser = (): User | null => {
  const savedUser = localStorage.getItem("user");
  if (!savedUser) return null;
  try {
    return JSON.parse(savedUser);
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(readStoredUser);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [sessionExpired, setSessionExpired] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  const clearSessionExpired = useCallback(() => setSessionExpired(false), []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("loginAt");
    sessionStorage.removeItem("tempToken");
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const expireSession = useCallback(() => {
    logout();
    setSessionExpired(true);
  }, [logout]);

  const resetTimer = useCallback(() => {
    if (!user) return;
    lastActivityRef.current = Date.now();
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      expireSession();
    }, INACTIVITY_LIMIT_MS);
  }, [user, expireSession]);

  const login = useCallback((userData: User, tokenValue: string) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", tokenValue);
    localStorage.setItem("loginAt", String(Date.now()));
    setUser(userData);
    setToken(tokenValue);
    setSessionExpired(false);
  }, []);

  useEffect(() => {
    if (!user || !token) {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      return;
    }

    const loginAt = Number(localStorage.getItem("loginAt") || Date.now());
    lastActivityRef.current = loginAt;
    resetTimer();

    const handleActivity = () => resetTimer();

    ACTIVITY_EVENTS.forEach((evt) =>
      window.addEventListener(evt, handleActivity, { passive: true })
    );

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "token" && !e.newValue) {
        setUser(null);
        setToken(null);
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, handleActivity));
      window.removeEventListener("storage", handleStorage);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [user, token, resetTimer]);

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, sessionExpired, clearSessionExpired }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};