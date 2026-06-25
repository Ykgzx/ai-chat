"use client";

import { useEffect } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      window.location.href = "/";
    }
  }, [user, isLoading]);

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="profile-page">
          <div className="profile-loading">
            <div className="profile-spinner" />
          </div>
        </div>
      </>
    );
  }

  if (!user) return null;

  const infoItems = [
    { icon: "👤", label: "ชื่อผู้ใช้", value: user.username },
    { icon: "📧", label: "อีเมล", value: user.email || "ยังไม่ได้ระบุ" },
    { icon: "📱", label: "เบอร์โทร", value: user.phone || "ยังไม่ได้ระบุ" },
    { icon: "🏠", label: "ที่อยู่", value: user.address || "ยังไม่ได้ระบุ" },
  ];

  return (
    <>
      <style>{`
        .profile-page {
          min-height: 100vh;
          background: linear-gradient(145deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%);
          padding: 100px 1.5rem 2rem;
          display: flex;
          justify-content: center;
          align-items: flex-start;
        }

        .profile-card {
          width: 100%;
          max-width: 500px;
          background: rgba(30, 30, 60, 0.6);
          backdrop-filter: blur(24px);
          border: 1px solid rgba(100, 100, 180, 0.15);
          border-radius: 1.5rem;
          padding: 2.5rem 2rem;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
          animation: profileIn 0.5s ease-out;
        }

        @keyframes profileIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .profile-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 2rem;
        }

        .profile-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          box-shadow: 0 0 30px rgba(102, 126, 234, 0.3);
        }

        .profile-name {
          color: #f1f5f9;
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0;
        }

        .profile-badge {
          background: rgba(102, 126, 234, 0.12);
          border: 1px solid rgba(102, 126, 234, 0.2);
          color: #a5b4fc;
          padding: 0.25rem 0.75rem;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 500;
        }

        .profile-info {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .profile-item {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          padding: 0.9rem 1rem;
          background: rgba(15, 15, 35, 0.4);
          border: 1px solid rgba(100, 100, 180, 0.1);
          border-radius: 0.85rem;
          transition: all 0.2s ease;
        }

        .profile-item:hover {
          background: rgba(15, 15, 35, 0.6);
          border-color: rgba(102, 126, 234, 0.2);
        }

        .profile-item-icon {
          font-size: 1.2rem;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(102, 126, 234, 0.1);
          border-radius: 0.6rem;
          flex-shrink: 0;
        }

        .profile-item-content {
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
          min-width: 0;
        }

        .profile-item-label {
          color: #94a3b8;
          font-size: 0.75rem;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .profile-item-value {
          color: #e2e8f0;
          font-size: 0.95rem;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .profile-item-value.empty {
          color: #64748b;
          font-style: italic;
        }

        .profile-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
        }

        .profile-spinner {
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
          .profile-page {
            padding: 80px 1rem 1rem;
          }
          .profile-card {
            padding: 1.5rem 1rem;
          }
          .profile-avatar {
            width: 60px;
            height: 60px;
            font-size: 1.5rem;
          }
          .profile-item {
            padding: 0.7rem 0.8rem;
            gap: 0.6rem;
          }
          .profile-item-icon {
            width: 32px;
            height: 32px;
            font-size: 1rem;
          }
          .profile-name {
            font-size: 1.25rem;
          }
        }
      `}</style>

      <Navbar />
      <div className="profile-page">
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">👤</div>
            <h1 className="profile-name">{user.username}</h1>
            <span className="profile-badge">✨ AI Chat Member</span>
          </div>

          <div className="profile-info">
            {infoItems.map((item) => (
              <div key={item.label} className="profile-item">
                <div className="profile-item-icon">{item.icon}</div>
                <div className="profile-item-content">
                  <span className="profile-item-label">{item.label}</span>
                  <span
                    className={`profile-item-value ${
                      item.value === "ยังไม่ได้ระบุ" ? "empty" : ""
                    }`}
                  >
                    {item.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}