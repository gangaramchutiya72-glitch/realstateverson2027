import React, { useState, useEffect, useMemo } from "react";
import { ChevronRight, CircleDollarSign } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import CryptoJS from "crypto-js";
import { getTeamOverview, SECRET_KEY } from "../api";
import "./Teams.css";
import pako from "pako";
import BottomBar from "./BottomBar";

const Teams = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Teams");
  const [teamData, setTeamData] = useState([]);
  const [totalTeams, settotalTeams] = useState(0);

  useEffect(() => {
    const fetchUserTeam = async () => {
      const encryptedUser = Cookies.get("2ndtredingWebUser");
      if (!encryptedUser) return navigate("/login");

      const base64 = encryptedUser.replace(/-/g, "+").replace(/_/g, "/");

      const decryptedBase64 = CryptoJS.AES.decrypt(base64, SECRET_KEY).toString(
        CryptoJS.enc.Utf8
      );
      if (!decryptedBase64) return null;

      const binaryString = atob(decryptedBase64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const decompressed = pako.inflate(bytes, { to: "string" });
      const userData = await JSON.parse(decompressed);
      if (!userData?._id) return navigate("/login");

      const res = await getTeamOverview(userData._id);
      const levels = [1, 2, 3];
      const teamResults = levels.map((level) => {
        const teamKey = `team${level}`;
        const team = res.success ? res?.overview[teamKey] || {} : {};
        settotalTeams(res?.overview?.totalTeams || 0);
        return {
          level,
          userid: userData?._id,
          totalRecharge: team.totalRecharge || 0,
          myCommission: team.totalCommission || 0,
          commissionRate: team.commissionRate
            ? `${team.commissionRate}%`
            : "0%",
          path:
            level === 1
              ? "/teamonelevel"
              : level === 2
              ? "/teamtwolevel"
              : "/teamthreelevel",
        };
      });

      setTeamData(teamResults);
    };

    fetchUserTeam();
  }, [navigate]);

  const totals = useMemo(() => {
    return teamData.reduce(
      (acc, item) => ({
        recharge: acc.recharge + (Number(item.totalRecharge) || 0),
        commission: acc.commission + (Number(item.myCommission) || 0),
      }),
      { recharge: 0, commission: 0 }
    );
  }, [teamData]);

  return (
    <div id="teams-screen" className="tms-page">
      <header className="tms-topbar">
        <div className="tms-brand">
          <img src="/logo.jpg" alt="logo" className="tms-logo" />
          <div>
            <p className="tms-eyebrow">Network Desk</p>
            <h1 className="tms-title">Team</h1>
          </div>
        </div>
        <span className="tms-total-pill">Total Team Member: {totalTeams}</span>
      </header>

      <section className="tms-overview" aria-label="Team totals">
        <div className="tms-overview-cell">
          <span className="tms-overview-label">Total Recharge</span>
          <strong className="tms-overview-value">₹ {totals.recharge}</strong>
        </div>
        <div className="tms-overview-cell">
          <span className="tms-overview-label">Total Commission</span>
          <strong className="tms-overview-value">₹ {totals.commission}</strong>
        </div>
      </section>

      <section className="tms-list" aria-label="Team levels">
        {teamData.map((team, index) => {
          const fallbackRate =
            team.level === 1 ? "25" : team.level === 2 ? "8" : "2";
          const displayRate =
            team.commissionRate !== "0%"
              ? team.commissionRate
              : `${fallbackRate}%`;

          return (
            <article
              key={index}
              className="tms-card"
              onClick={() =>
                navigate(team.path, {
                  state: { userid: team.userid, level: team.level },
                })
              }
            >
              <div className="tms-card-head">
                <div className="tms-card-left">
                  <span className="tms-dollar-icon" aria-hidden="true">
                    <CircleDollarSign size={20} />
                  </span>
                  <div>
                    <h2 className="tms-card-title">Level {team.level} Teams</h2>
                    <p className="tms-card-sub">Commission Rate {displayRate}</p>
                  </div>
                </div>

                <div className="tms-card-right">
                  <span className="tms-rate-pill">{displayRate}</span>
                  <ChevronRight size={18} className="tms-arrow" />
                </div>
              </div>

              <div className="tms-metrics">
                <div className="tms-metric">
                  <span>Total Recharge</span>
                  <strong>₹ {team.totalRecharge}</strong>
                </div>
                <div className="tms-metric">
                  <span>My Commission</span>
                  <strong>₹ {team.myCommission}</strong>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <BottomBar activeTab={activeTab} onSelect={setActiveTab} />
    </div>
  );
};

export default Teams;
