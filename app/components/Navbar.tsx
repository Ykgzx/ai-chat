"use client";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  return (
    <>
      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 64px;
          background: rgba(15, 15, 35, 0.85);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(100, 100, 180, 0.12);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1.5rem;
          z-index: 50;
        }

        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          text-decoration: none;
        }

        .navbar-logo {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(102, 126, 234, 0.3);
        }

        .navbar-name {
          font-size: 1.1rem;
          font-weight: 700;
          background: linear-gradient(135deg, #a5b4fc, #c4b5fd);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .navbar-links {
          display: flex;
          align-items: center;
          gap: 0.3rem;
        }

        .navbar-link {
          color: #94a3b8;
          text-decoration: none;
          font-size: 0.88rem;
          font-weight: 500;
          padding: 0.45rem 0.85rem;
          border-radius: 0.6rem;
          transition: all 0.2s ease;
        }

        .navbar-link:hover {
          color: #e2e8f0;
          background: rgba(102, 126, 234, 0.1);
        }

        .navbar-user {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #cbd5e1;
          font-size: 0.85rem;
          padding: 0.35rem 0.7rem;
          background: rgba(102, 126, 234, 0.08);
          border-radius: 999px;
          border: 1px solid rgba(102, 126, 234, 0.15);
        }

        .navbar-user-icon {
          font-size: 0.8rem;
        }

        .navbar-logout {
          color: #f87171;
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.15);
          text-decoration: none;
          font-size: 0.82rem;
          font-weight: 500;
          padding: 0.4rem 0.75rem;
          border-radius: 0.6rem;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: inherit;
        }

        .navbar-logout:hover {
          background: rgba(239, 68, 68, 0.15);
          color: #fca5a5;
        }

        @media (max-width: 768px) {
          .navbar {
            padding: 0 1rem;
          }
          .navbar-name {
            display: none;
          }
          .navbar-links {
            gap: 0.1rem;
          }
          .navbar-link {
            padding: 0.4rem 0.5rem;
            font-size: 0;
          }
          .navbar-link::first-letter {
            font-size: 1.2rem;
          }
          .navbar-user {
            max-width: 100px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .navbar-logout {
            padding: 0.4rem;
            font-size: 0.8rem;
          }
        }
      `}</style>

      <nav className="navbar">
        <a href="/chat" className="navbar-brand">
          <img src="/ai.png" alt="AI Chat" className="navbar-logo" />
          <span className="navbar-name">AI Chat</span>
        </a>

        <div className="navbar-links">
          <a href="/chat" className="navbar-link">💬 Chat</a>
          <a href="/profile" className="navbar-link">👤 Profile</a>

          {user && (
            <span className="navbar-user">
              <span className="navbar-user-icon">✨</span>
              {user.username}
            </span>
          )}

          <button className="navbar-logout" onClick={handleLogout}>
            ออกจากระบบ
          </button>
        </div>
      </nav>
    </>
  );
}