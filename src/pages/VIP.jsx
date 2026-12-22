import React, { useMemo } from "react";
import { TrendingUp, Lock, CheckCircle, ArrowLeft } from "lucide-react";
import "./VIP.css";
import { useLocation, useNavigate } from "react-router-dom";
import BottomBar from "./BottomBar";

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

const formatCurrency = (amount) =>
  `₹${new Intl.NumberFormat("en-IN").format(amount)}`;

export const VIPBadge = ({
  levelData,
  size = "large",
  isCurrent = false,
  isUnlocked = true,
}) => {
  const sizeClass = size === "large" ? "vip-badge--lg" : "vip-badge--sm";
  const toneClass = `vip-tone-${levelData?.color || "gray"}`;
  const stateClass = isCurrent
    ? "vip-badge--current"
    : isUnlocked
    ? "vip-badge--unlocked"
    : "vip-badge--locked";

  return (
    <div className={`vip-badge ${sizeClass} ${toneClass} ${stateClass}`}>
      <span>{levelData?.badgeText || "V0"}</span>
    </div>
  );
};

const VIPTierGallery = ({ currentInvestment, currentLevel }) => {
  const tiers = VIP_LEVELS.filter((v) => v.level > 0);

  return (
    <section className="vip-matrix-card" aria-label="VIP tier roadmap">
      <div className="vip-matrix-head">
        <h2 className="vip-matrix-title">VIP Tier Matrix</h2>
        <span className="vip-tier-tag">{tiers.length} Levels</span>
      </div>

      <div className="vip-matrix-grid">
        {tiers.map((levelData) => {
          const isCurrent = levelData.level === currentLevel.level;
          const isUnlocked = currentInvestment >= levelData.investment;

          return (
            <div
              key={levelData.level}
              className={`vip-tier-tile ${isCurrent ? "is-current" : ""}`}
            >
              <div className="vip-tier-left">
                <VIPBadge
                  levelData={levelData}
                  size="small"
                  isCurrent={isCurrent}
                  isUnlocked={isUnlocked}
                />
                <div>
                  <p className="vip-tier-name">{levelData.name}</p>
                  <p className="vip-tier-req">
                    Min {formatCurrency(levelData.investment)}
                  </p>
                </div>
              </div>

              {isCurrent ? (
                <span className="vip-status vip-status--current">
                  <CheckCircle size={13} />
                  Active
                </span>
              ) : isUnlocked ? (
                <span className="vip-status vip-status--unlocked">
                  <CheckCircle size={13} />
                  Unlocked
                </span>
              ) : (
                <span className="vip-status vip-status--locked">
                  <Lock size={13} />
                  Locked
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

const VIP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userData = location.state || {};
  const currentInvestment = userData?.totalAmount?.totalRechargeAmount || 0;

  const { currentLevel, nextLevel } = useMemo(() => {
    let current = VIP_LEVELS[0];
    let next = VIP_LEVELS[1];

    for (let i = VIP_LEVELS.length - 1; i >= 0; i--) {
      if (currentInvestment >= VIP_LEVELS[i].investment) {
        current = VIP_LEVELS[i];
        next = i < VIP_LEVELS.length - 1 ? VIP_LEVELS[i + 1] : null;
        break;
      }
    }
    return { currentLevel: current, nextLevel: next };
  }, [currentInvestment]);

  const progressData = useMemo(() => {
    if (!nextLevel) {
      return { percentage: 100, remaining: 0 };
    }
    const prevInvestment = currentLevel.investment;
    const targetInvestment = nextLevel.investment;
    const span = targetInvestment - prevInvestment;
    const gained = currentInvestment - prevInvestment;
    const remaining = Math.max(0, targetInvestment - currentInvestment);
    const percentage = span > 0 ? Math.min(100, Math.max(0, (gained / span) * 100)) : 100;
    return { percentage, remaining };
  }, [currentInvestment, currentLevel, nextLevel]);

  return (
    <div id="vip-screen" className="vip-page">
      <div className="vip-shell">
        <header className="vip-topbar">
          <div className="vip-topbar-left">
            <button
              type="button"
              className="vip-back-btn"
              onClick={() => navigate(-1)}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <p className="vip-eyebrow">Membership Desk</p>
              <h1 className="vip-title">VIP Tiers</h1>
            </div>
          </div>
          <span className="vip-pill">Tier {currentLevel.name}</span>
        </header>

        <section className="vip-hero-grid">
          <div className="vip-panel vip-hero-status">
            <VIPBadge levelData={currentLevel} size="large" isCurrent={true} />
            <div className="vip-hero-meta">
              <p className="vip-hero-label">Total Account Investment</p>
              <p className="vip-hero-amount">{formatCurrency(currentInvestment)}</p>
              <p className="vip-hero-sub">Current Level: {currentLevel.name}</p>
            </div>
          </div>

          <div className="vip-panel">
            <div className="vip-progress-head">
              <h2 className="vip-progress-title">
                <TrendingUp size={17} />
                {nextLevel ? `Next: ${nextLevel.name}` : "Max Tier Reached"}
              </h2>
              <span className="vip-tier-tag">
                {Math.round(progressData.percentage)}%
              </span>
            </div>

            <div className="vip-track">
              <div
                className="vip-fill"
                style={{ width: `${progressData.percentage}%` }}
              />
            </div>

            <p className="vip-progress-note">
              {nextLevel ? (
                <>
                  Invest <strong>{formatCurrency(progressData.remaining)}</strong> more to unlock{" "}
                  <strong>{nextLevel.name}</strong>.
                </>
              ) : (
                "All available VIP tiers are unlocked on this account."
              )}
            </p>
          </div>
        </section>

        <VIPTierGallery
          currentInvestment={currentInvestment}
          currentLevel={currentLevel}
        />
      </div>

      <BottomBar activeTab="Profile" />
    </div>
  );
};

export default VIP;