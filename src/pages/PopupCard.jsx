import React, { useState, useEffect } from "react";
import { X, ShieldCheck, Zap, TrendingUp, ChevronRight, ExternalLink } from "lucide-react";

const PopupCard = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [groupLink, setGroupLink] = useState("");

  useEffect(() => {
    const fetchLinks = async () => {
      try {
        const data = [{ telegramGroupLink: "https://t.me/example" }];
        if (data && data.length > 0) {
          setGroupLink(data[0].telegramGroupLink || "");
        }
      } catch (err) {
        console.error("Failed to fetch links:", err);
      }
    };
    fetchLinks();

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
  };

  const alertStyles = `
    .alert-overlay {
      position: fixed;
      inset: 0;
      background-color: rgba(31, 36, 33, 0.45);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 9999;
      padding: 1rem;
    }

    .alert-card {
      background: linear-gradient(165deg, #ffffff 0%, #faf9f5 65%, #e6ebe6 100%);
      border-radius: 18px;
      border: 1.5px solid #b8c4b8;
      border-top: 5px solid #3e4f40;
      box-shadow: 0 18px 36px rgba(31, 36, 33, 0.2);
      width: 100%;
      max-width: 400px;
      position: relative;
      padding: 1.5rem;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #1f2421;
    }

    .alert-close-btn {
      position: absolute;
      top: 0.85rem;
      right: 0.85rem;
      color: #535c56;
      cursor: pointer;
      background: #e6ebe6;
      border: none;
      border-radius: 999px;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s, color 0.2s;
    }
    .alert-close-btn:hover {
      background: #3e4f40;
      color: #ffffff;
    }

    .alert-header {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #3e4f40;
      background: #e6ebe6;
      border: 1px solid #b8c4b8;
      padding: 0.3rem 0.65rem;
      border-radius: 999px;
      margin-bottom: 0.85rem;
    }

    .alert-title {
      font-size: 1.28rem;
      font-weight: 800;
      margin: 0 0 0.25rem;
      line-height: 1.2;
    }

    .alert-subtitle {
      font-size: 0.86rem;
      color: #535c56;
      margin: 0 0 1.2rem;
    }

    .feature-row {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .feature-pill {
      flex: 1;
      background: #ffffff;
      border: 1px solid #b8c4b8;
      padding: 0.55rem 0.75rem;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .pill-text {
      font-size: 0.76rem;
      font-weight: 600;
      color: #1f2421;
    }

    .status-badge {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.82rem;
      font-weight: 600;
      color: #1f2421;
      margin-bottom: 0.5rem;
      background: #ffffff;
      border: 1px solid #b8c4b8;
      padding: 0.55rem 0.75rem;
      border-radius: 12px;
    }

    .alert-cta-btn {
      width: 100%;
      padding: 0.8rem 1rem;
      background: linear-gradient(90deg, #3e4f40 0%, #5c6f5e 100%);
      color: #ffffff;
      border: none;
      border-radius: 12px;
      font-size: 0.92rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: transform 0.2s, opacity 0.2s;
      margin-top: 1rem;
    }

    .alert-cta-btn:hover {
      transform: translateY(-1px);
    }

    .footer-note {
      margin: 0.75rem 0 0;
      font-size: 0.72rem;
      color: #535c56;
      text-align: center;
    }
  `;

  if (!isOpen) return null;

  return (
    <div className="popup-wrapper">
      <style dangerouslySetInnerHTML={{ __html: alertStyles }} />

      <div className="alert-overlay">
        <div className="alert-card">
          <button onClick={handleClose} className="alert-close-btn" aria-label="Close">
            <X size={16} />
          </button>

          <div className="alert-header">
            <ShieldCheck size={14} />
            Verified Platform
          </div>

          <h2 className="alert-title">Realstate Investment</h2>
          <p className="alert-subtitle">Professional property asset management.</p>

          <div className="feature-row">
            <div className="feature-pill">
              <TrendingUp size={14} color="#3e4f40" />
              <span className="pill-text">Founded 2022</span>
            </div>
            <div className="feature-pill">
              <ExternalLink size={14} color="#3e4f40" />
              <span className="pill-text">Early Access</span>
            </div>
          </div>

          <div className="status-badge">
            <Zap size={14} fill="#5c6f5e" color="#3e4f40" />
            Instant Deposit Processing
          </div>

          <div className="status-badge">
            <Zap size={14} fill="#5c6f5e" color="#3e4f40" />
            Instant Withdrawal Processing
          </div>

          <button
            type="button"
            onClick={() => window.open(groupLink || "https://t.me/", "_blank")}
            className="alert-cta-btn"
          >
            Join Telegram Portal
            <ChevronRight size={18} />
          </button>

          <p className="footer-note">
            Secure community for real-time market updates.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PopupCard;
