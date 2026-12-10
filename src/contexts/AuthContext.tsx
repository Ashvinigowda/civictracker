import React, { createContext, useContext, useState, useEffect } from "react";
import { User, loginUser, signupUser } from "@/lib/api";
import { useNavigate } from "react-router-dom";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, role?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext };

function readStoredAuth(): { user: User | null; token: string | null } {
  try {
    const stored = localStorage.getItem("auth");
    if (stored) {
      const parsed = JSON.parse(stored);
      return { user: parsed.user ?? null, token: parsed.token ?? null };
    }
  } catch (err) {
    console.error("Error loading auth from localStorage:", err);
    localStorage.removeItem("auth");
  }
  return { user: null, token: null };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initialAuth = readStoredAuth();
  const [user, setUser] = useState<User | null>(initialAuth.user);
  const [token, setToken] = useState<string | null>(initialAuth.token);
  const navigate = useNavigate();

  const save = (user: User, token: string) => {
    setUser(user);
    setToken(token);
    localStorage.setItem("auth", JSON.stringify({ user, token }));
  };

  const login = async (email: string, password: string) => {
    const res = await loginUser(email, password);
    save(res.user, res.token);
    // redirect based on role
    if (res.user.role === "ADMIN") navigate("/admin");
    else if (["BBMP", "BWSSB", "BESOM"].includes(res.user.role)) navigate("/member");
    else navigate("/");
  };

  const signup = async (name: string, email: string, password: string, role?: string) => {
    const res = await signupUser({ name, email, password, role });
    save(res.user, res.token);
    if (res.user.role === "ADMIN") navigate("/admin");
    else if (["BBMP", "BWSSB", "BESOM"].includes(res.user.role)) navigate("/member");
    else navigate("/");
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("auth");
    navigate("/");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
