import React from "react";
import { useNavigate } from "react-router-dom";
import "./Teamonelevel.css";

const TeamOneLevel = () => {
  const navigate = useNavigate();

  const teamMembers = [
    { id: "91******85", date: "2025-02-09 14:26:36", status: "Not Active" },
    { id: "62******19", date: "2025-08-29 19:18:27", status: "Active" },
    { id: "96******10", date: "2025-08-28 17:31:36", status: "Not Active" },
    { id: "77******53", date: "2025-08-24 22:22:02", status: "Active" },
    { id: "70******23", date: "2025-08-20 23:39:34", status: "Active" },
    { id: "87******43", date: "2025-08-19 19:14:50", status: "Active" },
  ];

  const activeCount = teamMembers.filter((m) => m.status === "Active").length;

  return (
    <div id="team-one-screen" className="tol-page">
      <header className="tol-topbar">
        <div className="tol-brand">
          <p className="tol-eyebrow">Network Ledger</p>
          <h1 className="tol-title">Team 1 Members</h1>
        </div>
        <nav className="tol-nav-actions" aria-label="Quick navigation">
          <button
            type="button"
            className="tol-nav-btn"
            onClick={() => navigate("/home")}
          >
            Home
          </button>
          <button
            type="button"
            className="tol-nav-btn"
            onClick={() => navigate("/teams")}
          >
            Teams
          </button>
          <button
            type="button"
            className="tol-nav-btn"
            onClick={() => navigate("/account")}
          >
            Account
          </button>
        </nav>
      </header>

      <section className="tol-summary" aria-label="Team 1 summary">
        <div className="tol-stat-card">
          <span className="tol-stat-label">Valid / Total</span>
          <strong className="tol-stat-value">
            {activeCount}/{teamMembers.length}
          </strong>
        </div>
        <div className="tol-stat-card">
          <span className="tol-stat-label">Active Members</span>
          <strong className="tol-stat-value">{activeCount}</strong>
        </div>
        <div className="tol-stat-card">
          <span className="tol-stat-label">Inactive Members</span>
          <strong className="tol-stat-value">
            {teamMembers.length - activeCount}
          </strong>
        </div>
      </section>

      <section className="tol-section">
        <div className="tol-section-head">
          <h2 className="tol-section-title">Team 1 Members List</h2>
          <span className="tol-count-badge">{teamMembers.length} Records</span>
        </div>

        <div className="tol-list">
          {teamMembers.map((member, idx) => {
            const isActive = member.status === "Active";
            return (
              <div key={idx} className="tol-member-row">
                <div className="tol-member-meta">
                  <p className="tol-member-id">{member.id}</p>
                  <p className="tol-member-date">{member.date}</p>
                </div>
                <span
                  className={`tol-status ${
                    isActive ? "tol-status--active" : "tol-status--inactive"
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

export default TeamOneLevel;
