import React, { useEffect, useState } from "react";
import {
  ChevronRight,
  User,
  Copy,
  Check,
  ArrowLeft,
  AtSign,
  Phone,
  LogOut,
  TrendingDown,
  ShoppingCart,
  DollarSign,
  Wallet,
  Users,
  Info,
  Crown,
  Lock,
  KeyRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { VIPBadge } from "./VIP";
import BottomBar from "./BottomBar";

const AVATAR_URL =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80";

const copyToClipboard = (text) => {
  if (!text) return;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
  } catch (err) {
    console.error("Failed to copy text:", err);
  }
  document.body.removeChild(textarea);
};

const VIP_LEVELS = [
  { level: 0, name: "V₀", investment: 0, invites: 0, badgeText: "FREE", color: "gray" },
  { level: 1, name: "V₁", investment: 5000, invites: 0, badgeText: "V1", color: "slate" },
  { level: 2, name: "V₂", investment: 10000, invites: 0, badgeText: "V2", color: "amber" },
  { level: 3, name: "V₃", investment: 15000, invites: 0, badgeText: "V3", color: "blue" },
  { level: 4, name: "V₄", investment: 19440, invites: 0, badgeText: "V4", color: "purple" },
  { level: 5, name: "V₅", investment: 34440, invites: 0, badgeText: "V5", color: "pink" },
  { level: 6, name: "V₆", investment: 64440, invites: 0, badgeText: "V6", color: "emerald" },
  { level: 7, name: "V₇", investment: 144400, invites: 0, badgeText: "V7", color: "red" },
  { level: 8, name: "V₈", investment: 180000, invites: 0, badgeText: "V8", color: "yellow" },
];

const PROFILE_STYLES = `
  .prf-page {
    --prf-bg: #f4f2ec;
    --prf-accent: #5c6f5e;
    --prf-accent-deep: #3e4f40;
    --prf-accent-soft: #e6ebe6;
    --prf-border: #b8c4b8;
    --prf-ink: #1f2421;
    --prf-ink-muted: #535c56;
    --prf-surface: #ffffff;
    --prf-surface-tint: #faf9f5;

    min-height: 100dvh;
    width: 100%;
    background: linear-gradient(180deg, var(--prf-bg) 0%, #eceae1 55%, var(--prf-accent-soft) 100%);
    font-family: 'Inter', sans-serif;
    color: var(--prf-ink);
    padding: 0.95rem 1rem 6rem;
    box-sizing: border-box;
    overflow-x: hidden;
  }

  .prf-shell {
    max-width: 1020px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  /* Unified Top Profile Card */
  .prf-hero-card {
    background: linear-gradient(145deg, var(--prf-accent-deep) 0%, var(--prf-accent) 100%);
    border: 1.5px solid var(--prf-border);
    border-radius: 20px;
    padding: 1.15rem 1.25rem;
    color: var(--prf-surface);
    box-shadow: 0 10px 24px rgba(31, 36, 33, 0.14);
    display: flex;
    flex-direction: column;
    gap: 0.95rem;
  }

  .prf-hero-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .prf-brand-mini {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }

  .prf-logo {
    width: 30px;
    height: 30px;
    border-radius: 9px;
    object-fit: cover;
    border: 1px solid rgba(255, 255, 255, 0.45);
    background: var(--prf-surface);
  }

  .prf-eyebrow {
    margin: 0;
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.14em;
    color: rgba(255, 255, 255, 0.85);
  }

  .prf-status-chip {
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--prf-accent-deep);
    background: var(--prf-surface);
    border-radius: 999px;
    padding: 0.28rem 0.72rem;
    white-space: nowrap;
  }

  .prf-hero-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .prf-user-block {
    display: flex;
    align-items: center;
    gap: 0.95rem;
    min-width: 0;
  }

  .prf-avatar-box {
    position: relative;
    width: 68px;
    height: 68px;
    border-radius: 18px;
    overflow: hidden;
    border: 2px solid rgba(255, 255, 255, 0.85);
    background: var(--prf-accent-soft);
    color: var(--prf-accent-deep);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 1.15rem;
    flex-shrink: 0;
    box-shadow: 0 6px 14px rgba(0, 0, 0, 0.16);
  }

  .prf-avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
    display: block;
  }

  .prf-id-row {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .prf-id-text {
    font-size: 1.16rem;
    font-weight: 700;
    color: var(--prf-surface);
    letter-spacing: 0.01em;
  }

  .prf-copy-btn {
    border: 1px solid rgba(255, 255, 255, 0.35);
    background: rgba(255, 255, 255, 0.16);
    color: var(--prf-surface);
    border-radius: 8px;
    padding: 0.25rem 0.52rem;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.72rem;
    font-weight: 600;
    cursor: pointer;
  }

  .prf-copy-btn:hover {
    background: rgba(255, 255, 255, 0.26);
  }

  .prf-meta-line {
    margin: 4px 0 0;
    font-size: 0.78rem;
    color: rgba(255, 255, 255, 0.84);
  }

  .prf-vip-tag {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    background: var(--prf-surface);
    color: var(--prf-ink);
    border: 1.5px solid var(--prf-border);
    border-radius: 15px;
    padding: 0.45rem 0.78rem 0.45rem 0.5rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
    flex-shrink: 0;
  }

  .prf-vip-tag .vip-badge--sm {
    width: 34px;
    height: 34px;
    border-radius: 11px;
    font-size: 0.74rem;
    box-shadow: none;
  }

  .prf-vip-copy {
    display: flex;
    flex-direction: column;
    line-height: 1.15;
  }

  .prf-vip-caption {
    font-size: 0.64rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--prf-ink-muted);
  }

  .prf-vip-level {
    font-size: 0.9rem;
    font-weight: 800;
    color: var(--prf-accent-deep);
  }

  /* 4-Tile KPI Ribbon */
  .prf-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .prf-kpi-card {
    background: var(--prf-surface);
    border: 1.5px solid var(--prf-border);
    border-radius: 15px;
    padding: 0.85rem 0.95rem;
    display: flex;
    flex-direction: column;
    gap: 0.22rem;
  }

  .prf-kpi-val {
    font-size: 1.15rem;
    font-weight: 800;
    color: var(--prf-accent-deep);
  }

  .prf-kpi-lbl {
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--prf-ink-muted);
  }

  /* Asymmetric 2-Column Workspace */
  .prf-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    gap: 1rem;
    align-items: start;
  }

  .prf-panel {
    background: linear-gradient(165deg, var(--prf-surface) 0%, var(--prf-surface-tint) 100%);
    border: 1.5px solid var(--prf-border);
    border-top: 4px solid var(--prf-accent);
    border-radius: 18px;
    padding: 1.1rem;
    box-shadow: 0 8px 20px rgba(31, 36, 33, 0.06);
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .prf-panel-title {
    margin: 0;
    font-size: 0.98rem;
    font-weight: 700;
    color: var(--prf-ink);
    padding-bottom: 0.55rem;
    border-bottom: 1px solid var(--prf-accent-soft);
  }

  .prf-ledger-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .prf-ledger-tile {
    background: var(--prf-surface);
    border: 1.5px solid var(--prf-border);
    border-radius: 15px;
    padding: 0.85rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.65rem;
    cursor: pointer;
    transition: transform 0.15s ease, border-color 0.2s ease;
  }

  .prf-ledger-tile:hover {
    transform: translateY(-1px);
    border-color: var(--prf-accent-deep);
  }

  .prf-ledger-top {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--prf-ink-muted);
  }

  .prf-ledger-val {
    margin: 0.25rem 0 0;
    font-size: 1.18rem;
    font-weight: 800;
    color: var(--prf-ink);
  }

  .prf-ledger-cta {
    width: 100%;
    padding: 0.55rem 0.75rem;
    border-radius: 10px;
    border: 1px solid var(--prf-border);
    background: var(--prf-accent-soft);
    color: var(--prf-accent-deep);
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
  }

  .prf-ledger-cta:hover {
    background: var(--prf-accent-deep);
    color: var(--prf-surface);
  }

  .prf-services-list {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .prf-service-row {
    width: 100%;
    background: var(--prf-surface);
    border: 1px solid var(--prf-border);
    border-radius: 13px;
    padding: 0.78rem 0.9rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    color: var(--prf-ink);
    transition: background-color 0.18s ease, border-color 0.18s ease;
  }

  .prf-service-row:hover {
    background: var(--prf-accent-soft);
    border-color: var(--prf-accent-deep);
  }

  .prf-service-left {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    font-size: 0.92rem;
    font-weight: 600;
  }

  .prf-service-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--prf-accent-soft);
    color: var(--prf-accent-deep);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .prf-signout-btn {
    width: 100%;
    padding: 0.9rem 1rem;
    border-radius: 14px;
    border: 1.5px solid var(--prf-accent-deep);
    background: var(--prf-surface);
    color: var(--prf-accent-deep);
    font-size: 0.96rem;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  .prf-signout-btn:hover {
    background: var(--prf-accent-deep);
    color: var(--prf-surface);
  }

  .prf-detail-bar {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    background: var(--prf-surface);
    border: 1.5px solid var(--prf-border);
    border-radius: 16px;
    padding: 0.8rem 1rem;
  }

  .prf-back-btn {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    border: 1px solid var(--prf-border);
    background: var(--prf-accent-soft);
    color: var(--prf-ink);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .prf-detail-card {
    background: var(--prf-surface);
    border: 1.5px solid var(--prf-border);
    border-radius: 16px;
    padding: 0.4rem 1rem;
  }

  .prf-detail-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.9rem 0;
    border-bottom: 1px solid var(--prf-accent-soft);
  }

  .prf-detail-row:last-child {
    border-bottom: none;
  }

  .prf-detail-left {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    color: var(--prf-ink-muted);
    font-size: 0.88rem;
  }

  .prf-detail-val {
    font-weight: 700;
    color: var(--prf-ink);
  }

  @media (max-width: 820px) {
    .prf-workspace {
      grid-template-columns: 1fr;
    }

    .prf-kpi-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 560px) {
    .prf-hero-main {
      flex-direction: column;
      align-items: flex-start;
    }

    .prf-ledger-grid {
      grid-template-columns: 1fr;
    }
  }
`;

const Profile = ({ userInfo = {}, accountData = {} }) => {
  const [user, setUser] = useState({
    phone: userInfo?.phone || "N/A",
    userId: userInfo?.userId || "-",
    referralCode: userInfo?.userInfo?.referralCode || "-",
    balance: userInfo?.updatedData?.balance || 0,
    pendingIncome: userInfo?.updatedData?.pendingIncome || 0,
    totalBuy: userInfo?.updatedData?.totalBuy || 0,
    withdrawal: userInfo?.updatedData?.Withdrawal || 0,
    registrationDate: userInfo?.userInfo?.registrationDate || new Date(),
  });

  const navigate = useNavigate();
  const [activeScreen, setActiveScreen] = useState("home");
  const [copied, setCopied] = useState(false);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const accountPayloadData = [
    { label: "Total Buy", value: accountData?.totalBuy ?? 0 },
    { label: "Product Income", value: accountData?.productIncome ?? 0 },
    { label: "Pending Income", value: accountData?.pendingIncome ?? 0 },
    { label: "Tasks Reward", value: accountData?.tasksReward ?? 0 },
  ];

  const services = [
    { name: "Team", icon: Users, path: "/teams", userInfo },
    { name: "User Info", icon: Info, path: "/info", userInfo },
    // { name: "About", icon: User, path: "/about", userInfo },
    { name: "VIP", icon: Crown, path: "/vip", userInfo },
    { name: "Trade Password", icon: Lock, path: "/tradepassword", userInfo },
    { name: "Change Password", icon: KeyRound, path: "/ChangePassword", userInfo },
  ];

  useEffect(() => {
    setUser({
      phone: userInfo?.phone || "N/A",
      userId: userInfo?.userId || "-",
      referralCode: userInfo?.userInfo?.referralCode || "-",
      balance: userInfo?.updatedData?.balance || 0,
      pendingIncome: userInfo?.updatedData?.pendingIncome || 0,
      totalBuy: userInfo?.updatedData?.totalBuy || 0,
      withdrawal: userInfo?.updatedData?.Withdrawal || 0,
      registrationDate: userInfo?.userInfo?.registrationDate || new Date(),
    });
  }, [
    userInfo?.phone,
    userInfo?.updatedData?.Withdrawal,
    userInfo?.updatedData?.balance,
    userInfo?.updatedData?.pendingIncome,
    userInfo?.updatedData?.totalBuy,
    userInfo?.userId,
    userInfo?.userInfo?.referralCode,
    userInfo?.userInfo?.registrationDate,
  ]);

  const rawId = String(userInfo?.userId || "");
  const truncatedId = rawId.length > 7 ? `${rawId.slice(0, 7)}..` : rawId || "-";
  const currentInvestment = userInfo?.totalAmount?.totalRechargeAmount || 0;

  let currentVip = VIP_LEVELS[0];
  for (let i = VIP_LEVELS.length - 1; i >= 0; i--) {
    if (currentInvestment >= VIP_LEVELS[i].investment) {
      currentVip = VIP_LEVELS[i];
      break;
    }
  }

  const handleCopyId = () => {
    copyToClipboard(rawId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const formatMetric = (val = 0) =>
    val >= 1000000
      ? `${(val / 1000000).toFixed(1)}M`
      : val >= 1000
      ? `${(val / 1000).toFixed(1)}K`
      : val;

  return (
    <div id="profile-screen" className="prf-page">
      <style>{PROFILE_STYLES}</style>

      <div className="prf-shell">
        {activeScreen !== "profit" ? (
          <>
            <header className="prf-hero-card">
              <div className="prf-hero-top">
                <div className="prf-brand-mini">
                  <img src="/logo.jpg" alt="Logo" className="prf-logo" />
                  <p className="prf-eyebrow">Account Desk</p>
                </div>
                <span className="prf-status-chip">Verified Member</span>
              </div>

              <div className="prf-hero-main">
                <div className="prf-user-block">
                  <div className="prf-avatar-box">
                    {avatarBroken ? (
                      <span>{truncatedId.slice(0, 2).toUpperCase()}</span>
                    ) : (
                      <img
                        src={AVATAR_URL}
                        alt="Member portrait"
                        className="prf-avatar-img"
                        onError={() => setAvatarBroken(true)}
                      />
                    )}
                  </div>

                  <div>
                    <div className="prf-id-row">
                      <span className="prf-id-text">ID: {truncatedId}</span>
                      <button
                        type="button"
                        onClick={handleCopyId}
                        className="prf-copy-btn"
                        title="Copy User ID"
                      >
                        {copied ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copied ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                    <p className="prf-meta-line">
                      Phone: {user.phone} · Ref: {user.referralCode}
                    </p>
                  </div>
                </div>

                <div
                  className="prf-vip-tag"
                  onClick={() => navigate("/vip", { state: userInfo })}
                  style={{ cursor: "pointer" }}
                >
                  <VIPBadge levelData={currentVip} size="small" isCurrent={true} />
                  <div className="prf-vip-copy">
                    <span className="prf-vip-caption">Membership</span>
                    <span className="prf-vip-level">VIP {currentVip.name}</span>
                  </div>
                </div>
              </div>
            </header>

            <section className="prf-kpi-grid" aria-label="Account metrics">
              {accountPayloadData.map((item) => (
                <div key={item.label} className="prf-kpi-card">
                  <span className="prf-kpi-val">{formatMetric(item.value)}</span>
                  <span className="prf-kpi-lbl">{item.label}</span>
                </div>
              ))}
            </section>

            <div className="prf-workspace">
              <section className="prf-panel" aria-label="Financial summary">
                <h2 className="prf-panel-title">Financial Summary</h2>
                <div className="prf-ledger-grid">
                  <div
                    className="prf-ledger-tile"
                    onClick={() =>
                      navigate("/RechargeHistory", {
                        state: {
                          data: userInfo?.rechargeHistory,
                          totalAmount: userInfo?.totalAmount?.totalRechargeAmount,
                        },
                      })
                    }
                  >
                    <div>
                      <div className="prf-ledger-top">
                        <Wallet size={15} />
                        <span>Balance</span>
                      </div>
                      <p className="prf-ledger-val">
                        ₹{Number(user.balance || 0).toFixed(2)}
                      </p>
                    </div>
                    <button type="button" className="prf-ledger-cta">
                      Recharge History
                    </button>
                  </div>

                  <div
                    className="prf-ledger-tile"
                    onClick={() =>
                      navigate("/orders", { state: userInfo?.withdrawHistory })
                    }
                  >
                    <div>
                      <div className="prf-ledger-top">
                        <ShoppingCart size={15} />
                        <span>Total Orders</span>
                      </div>
                      <p className="prf-ledger-val">{accountData?.ordersCount ?? 0}</p>
                    </div>
                    <button type="button" className="prf-ledger-cta">
                      Orders History
                    </button>
                  </div>

                  <div
                    className="prf-ledger-tile"
                    onClick={() =>
                      navigate("/orders", { state: userInfo?.withdrawHistory })
                    }
                  >
                    <div>
                      <div className="prf-ledger-top">
                        <DollarSign size={15} />
                        <span>Total Buy</span>
                      </div>
                      <p className="prf-ledger-val">
                        ₹{Number(user.totalBuy || 0).toFixed(2)}
                      </p>
                    </div>
                    <button type="button" className="prf-ledger-cta">
                      Orders History
                    </button>
                  </div>

                  <div
                    className="prf-ledger-tile"
                    onClick={() =>
                      navigate("/WithdrawHistory", {
                        state: {
                          data: userInfo?.withdrawHistory,
                          totalAmount: userInfo?.totalAmount?.totalWithdrawAmount,
                        },
                      })
                    }
                  >
                    <div>
                      <div className="prf-ledger-top">
                        <TrendingDown size={15} />
                        <span>Withdrawal</span>
                      </div>
                      <p className="prf-ledger-val">
                        ₹{Number(user.withdrawal || 0).toFixed(2)}
                      </p>
                    </div>
                    <button type="button" className="prf-ledger-cta">
                      Withdrawal History
                    </button>
                  </div>
                </div>
              </section>

              <section className="prf-panel" aria-label="Services">
                <h2 className="prf-panel-title">My Services</h2>
                <div className="prf-services-list">
                  {services.map((service) => {
                    const IconComponent = service.icon;
                    return (
                      <button
                        key={service.name}
                        type="button"
                        className="prf-service-row"
                        onClick={() =>
                          navigate(service.path, { state: service.userInfo })
                        }
                      >
                        <span className="prf-service-left">
                          <span className="prf-service-icon">
                            <IconComponent size={17} />
                          </span>
                          <span>{service.name}</span>
                        </span>
                        <ChevronRight size={18} />
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            <button
              type="button"
              className="prf-signout-btn"
              onClick={() => {
                Cookies.remove("2ndtredingWeb");
                Cookies.remove("2ndtredingWebUser");
                localStorage.removeItem("userData");
                navigate("/login");
              }}
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <>
            <div className="prf-detail-bar">
              <button
                type="button"
                className="prf-back-btn"
                onClick={() => setActiveScreen("home")}
              >
                <ArrowLeft size={18} />
              </button>
              <h2 className="prf-panel-title" style={{ border: "none", padding: 0 }}>
                Profile Record
              </h2>
            </div>

            <div className="prf-detail-card">
              <div className="prf-detail-row">
                <span className="prf-detail-left">
                  <AtSign size={17} />
                  <span>Username</span>
                </span>
                <span className="prf-detail-val">{userInfo?.username || "-"}</span>
              </div>
              <div className="prf-detail-row">
                <span className="prf-detail-left">
                  <Phone size={17} />
                  <span>Number</span>
                </span>
                <span className="prf-detail-val">{userInfo?.number || user.phone}</span>
              </div>
              <div className="prf-detail-row">
                <span className="prf-detail-left">
                  <User size={17} />
                  <span>User ID</span>
                </span>
                <span className="prf-detail-val">{rawId || "-"}</span>
              </div>
            </div>
          </>
        )}
      </div>

      <BottomBar activeTab="Profile" />
    </div>
  );
};

export default Profile;
