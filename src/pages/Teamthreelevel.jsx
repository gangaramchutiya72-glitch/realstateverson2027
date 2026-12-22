import React from "react";
import { useNavigate } from "react-router-dom";
import "./Teamthreelevel.css";

const TeamThreeLevel = () => {
  const navigate = useNavigate();

  const teamMembers = [
    { id: "62******08", date: "2025-08-25 23:05:05", status: "Not Active" },
    { id: "70******51", date: "2025-08-25 22:45:04", status: "Not Active" },
    { id: "85******80", date: "2025-08-23 01:19:12", status: "Not Active" },
  ];

  const activeCount = teamMembers.filter((m) => m.status === "Active").length;

  return (
    <div id="team-three-screen" className="ttl3-page">
      <header className="ttl3-topbar">
        <div className="ttl3-brand">
          <p className="ttl3-eyebrow">Network Ledger</p>
          <h1 className="ttl3-title">Team 3 Members</h1>
        </div>
        <nav className="ttl3-nav-actions" aria-label="Quick navigation">
          <button
            type="button"
            className="ttl3-nav-btn"
            onClick={() => navigate("/home")}
          >
            Home
          </button>
          <button
            type="button"
            className="ttl3-nav-btn"
            onClick={() => navigate("/teams")}
          >
            Teams
          </button>
          <button
            type="button"
            className="ttl3-nav-btn"
            onClick={() => navigate("/account")}
          >
            Account
          </button>
        </nav>
      </header>

      <section className="ttl3-summary" aria-label="Team 3 summary">
        <div className="ttl3-stat-card">
          <span className="ttl3-stat-label">Valid / Total</span>
          <strong className="ttl3-stat-value">
            {activeCount}/{teamMembers.length}
          </strong>
        </div>
        <div className="ttl3-stat-card">
          <span className="ttl3-stat-label">Active Members</span>
          <strong className="ttl3-stat-value">{activeCount}</strong>
        </div>
        <div className="ttl3-stat-card">
          <span className="ttl3-stat-label">Inactive Members</span>
          <strong className="ttl3-stat-value">
            {teamMembers.length - activeCount}
          </strong>
        </div>
      </section>

      <section className="ttl3-section">
        <div className="ttl3-section-head">
          <h2 className="ttl3-section-title">Team 3 Members List</h2>
          <span className="ttl3-count-badge">{teamMembers.length} Records</span>
        </div>

        <div className="ttl3-list">
          {teamMembers.map((member, idx) => {
            const isActive = member.status === "Active";
            return (
              <div key={idx} className="ttl3-member-row">
                <div className="ttl3-member-meta">
                  <p className="ttl3-member-id">{member.id}</p>
                  <p className="ttl3-member-date">{member.date}</p>
                </div>
                <span
                  className={`ttl3-status ${
                    isActive ? "ttl3-status--active" : "ttl3-status--inactive"
                  }`}
                >
                  {member.status}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      
    </div>
  );
};

export default TeamThreeLevel;

