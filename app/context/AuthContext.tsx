"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

export interface User {
  username: string;
  email: string;
  phone: string;
  address: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => { success: boolean; error?: string };
  register: (data: RegisterData) => { success: boolean; error?: string };
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
}

interface RegisterData {
  username: string;
  password: string;
  email: string;
  phone: string;
  address: string;
}

interface StoredUser {
  username: string;
  password: string;
  email: string;
  phone: string;
  address: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, restore session from localStorage
  useEffect(() => {
    const session = localStorage.getItem("ai_chat_session");
    if (session) {
      try {
        setUser(JSON.parse(session));
      } catch {
        localStorage.removeItem("ai_chat_session");
      }
    }
    setIsLoading(false);
  }, []);

  const getUsers = (): StoredUser[] => {
    try {
      return JSON.parse(localStorage.getItem("ai_chat_users") || "[]");
    } catch {
      return [];
    }
  };

  const saveUsers = (users: StoredUser[]) => {
    localStorage.setItem("ai_chat_users", JSON.stringify(users));
  };

  const login = (username: string, password: string) => {
    const users = getUsers();
    const found = users.find(
      (u) => u.username === username && u.password === password
    );

    if (!found) {
      return { success: false, error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" };
    }

    const sessionUser: User = {
      username: found.username,
      email: found.email,
      phone: found.phone,
      address: found.address,
    };

    setUser(sessionUser);
    localStorage.setItem("ai_chat_session", JSON.stringify(sessionUser));
    return { success: true };
  };

  const register = (data: RegisterData) => {
    const users = getUsers();

    if (users.some((u) => u.username === data.username)) {
      return { success: false, error: "ชื่อผู้ใช้นี้ถูกใช้ไปแล้ว" };
    }

    users.push(data);
    saveUsers(users);

    // Auto-login after register
    const sessionUser: User = {
      username: data.username,
      email: data.email,
      phone: data.phone,
      address: data.address,
    };
    setUser(sessionUser);
    localStorage.setItem("ai_chat_session", JSON.stringify(sessionUser));

    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("ai_chat_session");
  };

  const updateProfile = (data: Partial<User>) => {
    if (!user) return;

    const updated = { ...user, ...data };
    setUser(updated);
    localStorage.setItem("ai_chat_session", JSON.stringify(updated));

    // Also update in users array
    const users = getUsers();
    const idx = users.findIndex((u) => u.username === user.username);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...data };
      saveUsers(users);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
