"use client";

import { useState, FormEvent, useEffect } from "react";
import { useAuth } from "./context/AuthContext";

export default function LoginPage() {
  const { login, user, isLoading } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!isLoading && user) {
      window.location.href = "/chat";
    }
  }, [user, isLoading]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    const result = login(username.trim(), password);
    if (result.success) {
      setShowSuccess(true);
      setTimeout(() => {
        window.location.href = "/chat";
      }, 800);
    } else {
      setError(result.error || "เกิดข้อผิดพลาด");
    }
  };

  if (isLoading) {
    return (
      <div className="auth-page">
        <div className="auth-loading">
          <div className="auth-spinner" />
        </div>
      </div>
    );
  }

  if (user) return null;

  return (
    <>
      <style>{authStyles}</style>
      <div className="auth-page">
        <div className="auth-bg-orb auth-bg-orb-1" />
        <div className="auth-bg-orb auth-bg-orb-2" />
        <div className="auth-bg-orb auth-bg-orb-3" />

        <div className={`auth-card ${showSuccess ? "auth-card-success" : ""}`}>
          <div className="auth-logo">✨</div>
          <h1 className="auth-title">ยินดีต้อนรับ</h1>
          <p className="auth-subtitle">เข้าสู่ระบบเพื่อเริ่มแชทกับ AI</p>

          {error && (
            <div className="auth-error">
              <span>⚠️</span> {error}
            </div>
          )}

          {showSuccess && (
            <div className="auth-success">
              <span>✅</span> เข้าสู่ระบบสำเร็จ! กำลังเปลี่ยนหน้า...
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label htmlFor="login-username">ชื่อผู้ใช้</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon">👤</span>
                <input
                  id="login-username"
                  type="text"
                  placeholder="กรอกชื่อผู้ใช้"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">รหัสผ่าน</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon">🔒</span>
                <input
                  id="login-password"
                  type="password"
                  placeholder="กรอกรหัสผ่าน"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={showSuccess}>
              เข้าสู่ระบบ
            </button>
          </form>

          <p className="auth-switch">
            ยังไม่มีบัญชี?{" "}
            <a href="/register">สมัครสมาชิก</a>
          </p>
        </div>
      </div>
    </>
  );
}

const authStyles = `
  .auth-page {
    min-height: 100vh;
    background: linear-gradient(145deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    position: relative;
    overflow: hidden;
  }

  .auth-bg-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.15;
    pointer-events: none;
  }

  .auth-bg-orb-1 {
    width: 400px; height: 400px;
    background: #667eea;
    top: -100px; left: -100px;
    animation: float1 8s ease-in-out infinite;
  }

  .auth-bg-orb-2 {
    width: 300px; height: 300px;
    background: #764ba2;
    bottom: -50px; right: -50px;
    animation: float2 10s ease-in-out infinite;
  }

  .auth-bg-orb-3 {
    width: 200px; height: 200px;
    background: #f093fb;
    top: 50%; left: 60%;
    animation: float3 12s ease-in-out infinite;
  }

  @keyframes float1 {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(40px, 30px); }
  }
  @keyframes float2 {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(-30px, -40px); }
  }
  @keyframes float3 {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(-20px, 20px); }
  }

  .auth-card {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 420px;
    background: rgba(30, 30, 60, 0.6);
    backdrop-filter: blur(24px);
    border: 1px solid rgba(100, 100, 180, 0.15);
    border-radius: 1.5rem;
    padding: 2.5rem 2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    animation: cardIn 0.5s ease-out;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  }

  .auth-card-success {
    border-color: rgba(52, 211, 153, 0.3);
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), 0 0 30px rgba(52, 211, 153, 0.1);
  }

  @keyframes cardIn {
    from { opacity: 0; transform: translateY(20px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  .auth-logo {
    width: 64px; height: 64px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.6rem;
    box-shadow: 0 0 30px rgba(102, 126, 234, 0.3);
    margin-bottom: 0.5rem;
  }

  .auth-title {
    color: #f1f5f9;
    font-size: 1.6rem;
    font-weight: 700;
    margin: 0;
  }

  .auth-subtitle {
    color: #94a3b8;
    font-size: 0.9rem;
    margin: 0 0 0.5rem;
  }

  .auth-error {
    width: 100%;
    background: rgba(239, 68, 68, 0.12);
    border: 1px solid rgba(239, 68, 68, 0.25);
    color: #fca5a5;
    padding: 0.6rem 0.9rem;
    border-radius: 0.7rem;
    font-size: 0.85rem;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    animation: shake 0.4s ease;
  }

  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-6px); }
    75% { transform: translateX(6px); }
  }

  .auth-success {
    width: 100%;
    background: rgba(52, 211, 153, 0.12);
    border: 1px solid rgba(52, 211, 153, 0.25);
    color: #6ee7b7;
    padding: 0.6rem 0.9rem;
    border-radius: 0.7rem;
    font-size: 0.85rem;
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .auth-form {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-top: 0.5rem;
  }

  .auth-field {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .auth-field label {
    color: #cbd5e1;
    font-size: 0.82rem;
    font-weight: 500;
    padding-left: 0.2rem;
  }

  .auth-input-wrapper {
    display: flex;
    align-items: center;
    background: rgba(15, 15, 35, 0.5);
    border: 1px solid rgba(100, 100, 180, 0.2);
    border-radius: 0.75rem;
    padding: 0 0.8rem;
    transition: all 0.2s ease;
  }

  .auth-input-wrapper:focus-within {
    border-color: rgba(102, 126, 234, 0.5);
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.08);
  }

  .auth-input-icon {
    font-size: 0.9rem;
    margin-right: 0.5rem;
    flex-shrink: 0;
  }

  .auth-input-wrapper input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: #e2e8f0;
    padding: 0.7rem 0;
    font-size: 0.9rem;
    font-family: inherit;
  }

  .auth-input-wrapper input::placeholder {
    color: #475569;
  }

  .auth-submit {
    width: 100%;
    padding: 0.75rem;
    border: none;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    margin-top: 0.5rem;
    font-family: inherit;
  }

  .auth-submit:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.35);
  }

  .auth-submit:active:not(:disabled) {
    transform: translateY(0);
  }

  .auth-submit:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .auth-switch {
    color: #94a3b8;
    font-size: 0.85rem;
    margin-top: 0.5rem;
  }

  .auth-switch a {
    color: #a5b4fc;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s;
  }

  .auth-switch a:hover {
    color: #c4b5fd;
    text-decoration: underline;
  }

  .auth-loading {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .auth-spinner {
    width: 40px; height: 40px;
    border: 3px solid rgba(100, 100, 180, 0.2);
    border-top-color: #667eea;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 768px) {
    .auth-page {
      padding: 1rem;
    }
    .auth-card {
      padding: 2rem 1.5rem;
    }
    .auth-logo {
      width: 54px;
      height: 54px;
      font-size: 1.4rem;
    }
    .auth-title {
      font-size: 1.4rem;
    }
    .auth-input-wrapper {
      padding: 0 0.6rem;
    }
    .auth-input-wrapper input {
      padding: 0.6rem 0;
    }
  }
`;
