import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Phone,
  Clipboard,
  CalendarDays,
  Copy,
  Check,
  ArrowLeft,
} from "lucide-react";
import "./Info.css";

const AVATAR_URL =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=280&q=80";

const UserAvatar = ({ fallbackText = "ID" }) => {
  const [imgBroken, setImgBroken] = useState(false);

  return (
    <div className="pinfo-avatar-wrap">
      {imgBroken ? (
        <span>{fallbackText}</span>
      ) : (
        <img
          src={AVATAR_URL}
          alt="Profile"
          className="pinfo-avatar-img"
          onError={() => setImgBroken(true)}
        />
      )}
    </div>
  );
};

const DetailItem = ({ icon: Icon, label, value, monetary = false }) => {
  const displayValue = monetary
    ? `₹${Number(value || 0)
        .toFixed(2)
        .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`
    : value || "N/A";

  return (
    <div className="pinfo-detail-row">
      <div className="pinfo-detail-label">
        <Icon size={18} className="pinfo-detail-icon" />
        <span>{label}</span>
      </div>
      <span
        className={`pinfo-detail-value ${
          monetary ? "pinfo-detail-value--money" : ""
        }`}
      >
        {displayValue}
      </span>
    </div>
  );
};

function Info() {
  const navigate = useNavigate();
  const location = useLocation();
  const [copiedKey, setCopiedKey] = useState(null);

  const [user, setUser] = useState({
    name: "",
    phone: "",
    userId: "",
    referralCode: "",
    balance: 0,
    pendingIncome: 0,
    totalBuy: 0,
    withdrawal: 0,
    registrationDate: "",
  });

  const userData = location.state || {};

  useEffect(() => {
    if (userData?.rechargeHistory) {
      userData.rechargeHistory.type = "Recharge History";
    }
    if (userData?.withdrawHistory) {
      userData.withdrawHistory.type = "Withdraw History";
    }

    setUser({
      name: userData?.username || "",
      phone: userData?.phone || "N/A",
      userId: userData?.userId || "-",
      referralCode:
        userData?.UserData?.referralCode ||
        userData?.userInfo?.referralCode ||
        "-",
      balance: userData?.updatedData?.balance || 0,
      pendingIncome: userData?.updatedData?.pendingIncome || 0,
      totalBuy: userData?.updatedData?.totalBuy || 0,
      withdrawal: userData?.updatedData?.withdrawal || 0,
      registrationDate:
        userData?.UserData?.registrationDate ||
        userData?.userInfo?.registrationDate ||
        new Date(),
    });
  }, [userData]);

  const handleCopy = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(String(text));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  const formattedDate = user.registrationDate
    ? new Date(user.registrationDate).toLocaleDateString()
    : "N/A";
  const initials = String(user.userId || "ID").slice(0, 2).toUpperCase();

  return (
    <div id="info-screen" className="pinfo-page">
      <div className="pinfo-shell">
        <header className="pinfo-topbar">
          <div className="pinfo-topbar-left">
            <button
              type="button"
              className="pinfo-back-btn"
              onClick={() => navigate(-1)}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <p className="pinfo-eyebrow">Account Desk</p>
              <h1 className="pinfo-title">User Information</h1>
            </div>
          </div>
          <span className="pinfo-status-chip">Verified Profile</span>
        </header>

        <section className="pinfo-identity-card" aria-label="Profile identity">
          <div className="pinfo-profile-row">
            <UserAvatar fallbackText={initials} />
            <div className="pinfo-meta">
              <p className="pinfo-member-date">
                <CalendarDays size={15} />
                <span>Member Since: {formattedDate}</span>
              </p>

              <div className="pinfo-id-pill">
                <span className="pinfo-id-label">ID</span>
                <span className="pinfo-id-text">{user.userId}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(user.userId, "userId")}
                  className="pinfo-copy-btn"
                  aria-label="Copy User ID"
                >
                  {copiedKey === "userId" ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedKey === "userId" ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="pinfo-grid">
          <section className="pinfo-section" aria-label="Account details">
            <h2 className="pinfo-section-title">Account Details</h2>
            <DetailItem icon={Phone} label="Phone" value={user.phone} />

            <div className="pinfo-detail-row">
              <div className="pinfo-detail-label">
                <Clipboard size={18} className="pinfo-detail-icon" />
                <span>Referral Code</span>
              </div>
              <div className="pinfo-detail-value">
                <span>{user.referralCode}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(user.referralCode, "referral")}
                  className="pinfo-copy-btn pinfo-copy-btn--muted"
                  aria-label="Copy Referral Code"
                >
                  {copiedKey === "referral" ? (
                    <Check size={13} />
                  ) : (
                    <Copy size={13} />
                  )}
                  <span>{copiedKey === "referral" ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
          </section>

          <section className="pinfo-section" aria-label="Account snapshot">
            <h2 className="pinfo-section-title">Account Snapshot</h2>
            <div className="pinfo-snapshot-grid">
              <div className="pinfo-snapshot-tile">
                <span className="pinfo-snapshot-label">Balance</span>
                <strong className="pinfo-snapshot-val">
                  ₹{Number(user.balance || 0).toFixed(2)}
                </strong>
              </div>
              <div className="pinfo-snapshot-tile">
                <span className="pinfo-snapshot-label">Pending Income</span>
                <strong className="pinfo-snapshot-val">
                  ₹{Number(user.pendingIncome || 0).toFixed(2)}
                </strong>
              </div>
              <div className="pinfo-snapshot-tile">
                <span className="pinfo-snapshot-label">Total Buy</span>
                <strong className="pinfo-snapshot-val">
                  ₹{Number(user.totalBuy || 0).toFixed(2)}
                </strong>
              </div>
              <div className="pinfo-snapshot-tile">
                <span className="pinfo-snapshot-label">Withdrawal</span>
                <strong className="pinfo-snapshot-val">
                  ₹{Number(user.withdrawal || 0).toFixed(2)}
                </strong>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Info;
