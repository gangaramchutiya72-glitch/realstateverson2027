import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Teamtwolevel.css";
import { getTeamLevel } from "../api";
import { ArrowLeft } from "lucide-react";

const TeamTwoLevel = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userid, level } = location.state || {};

  const [teamMembers, setTeamMembers] = useState([]);

  useEffect(() => {
    if (!userid || !level) return;

    const fetchTeam = async () => {
      const res = await getTeamLevel(userid, level);
      if (res.success && res.team) {
        const members = res.team.flatMap((t) =>
          t.ids.map((id) => ({
            id: id.phone,
            date: id.date || "",
            status: t.totalCommission > 0 ? "Active" : "Not Active",
          }))
        );
        setTeamMembers(members);
      }
    };

    fetchTeam();
  }, [userid, level]);

  const activeCount = teamMembers.filter((m) => m.status === "Active").length;

  return (
    <div id="team-level-screen" className="ttl-page">
      <header className="ttl-topbar">
        <div className="ttl-topbar-left">
          <button
            type="button"
            className="ttl-back-btn"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <ArrowLeft size={18} color="#1f2421" />
          </button>
          <div>
            <p className="ttl-eyebrow">Network Ledger</p>
            <h1 className="ttl-title">Team {level} Members</h1>
          </div>
        </div>

        <span className="ttl-ratio-pill">
          Valid: {activeCount}/{teamMembers.length}
        </span>
      </header>

      <section className="ttl-summary" aria-label="Level summary">
        <div className="ttl-stat-card">
          <span className="ttl-stat-label">Active Referrals</span>
          <strong className="ttl-stat-value">{activeCount}</strong>
        </div>
        <div className="ttl-stat-card">
          <span className="ttl-stat-label">Total Members</span>
          <strong className="ttl-stat-value">{teamMembers.length}</strong>
        </div>
      </section>

      <section className="ttl-section">
        <div className="ttl-section-head">
          <h2 className="ttl-section-title">Team {level} Members List</h2>
          <span className="ttl-count-badge">{teamMembers.length} Records</span>
        </div>

        {teamMembers.length === 0 ? (
          <div className="ttl-empty">No members found for Level {level}.</div>
        ) : (
          <div className="ttl-list">
            {teamMembers.map((member, idx) => {
              const isActive = member.status === "Active";
              const maskedId = member.id ? `${member.id.slice(0, 5)}****` : "****";
              return (
                <div key={idx} className="ttl-member-row">
                  <div className="ttl-member-meta">
                    <p className="ttl-member-id">{maskedId}</p>
                    {member.date && <p className="ttl-member-sub">{member.date}</p>}
                  </div>
                  <span
                    className={`ttl-status ${
                      isActive ? "ttl-status--active" : "ttl-status--inactive"
                    }`}
                  >
                    {member.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default TeamTwoLevel;
