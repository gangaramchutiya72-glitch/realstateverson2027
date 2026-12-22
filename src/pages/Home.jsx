import React, { useEffect, useState } from "react";
import {
  Gift,
  Users,
  ShoppingBag,
  ArrowRight,
  Copy,
  Check,
  Share2,
  Award,
  Wallet,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Home.css";
import CryptoJS from "crypto-js";
import Cookies from "js-cookie";
import { getUserInfo, SECRET_KEY, tokenVerify } from "../api";
import Support from "./Support";
import pako from "pako";
import PopupCard from "./PopupCard";
import LiveProof from "./LiveProofList";
import BottomBar from "./BottomBar";

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("Home");
  const [UserData, setUserData] = useState({});
  const [copied, setCopied] = useState(false);
  const [balance, setBalance] = useState("0");
  const [withdraw, setwithdraw] = useState("0");
  const [TeamSize, setTeamSize] = useState(0);
  const navigate = useNavigate();

  const fetchUser = async () => {
    const encryptedUser = Cookies.get("2ndtredingWebUser");
    const token = Cookies.get("2ndtredingWeb");
    if (encryptedUser) {
      try {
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
        const UserData = await JSON.parse(decompressed);

        if (!UserData?._id) {
          navigate("/login");
        }
        const res1 = await tokenVerify(token, UserData?.phone);
        try {
          console.log(res1);
          if (res1.status === 200 && res1.data.success) {
            // Token valid
          } else {
            Cookies.remove("2ndtredingWeb");
            Cookies.remove("2ndtredingWebUser");
            localStorage.removeItem("userData");
            navigate("/login");
          }
        } catch (err) {
          console.error(err);
          if (err.response?.status === 403) {
            Cookies.remove("2ndtredingWeb");
            Cookies.remove("2ndtredingWebUser");
            localStorage.removeItem("userData");
            navigate("/login");
          } else {
            alert("Session expired or server error.");
          }
        }

        setUserData(UserData);

        const res = await getUserInfo(UserData._id);
        console.log(res?.data?.users?.team1);
        setTeamSize(res?.data?.activeCount || 0);
        setBalance(res?.data?.users?.balance || "0");
        setwithdraw(res?.data?.users?.Withdrawal || "0");
      } catch (err) {
        console.error("Failed to fetch user info:", err);
      }
    } else {
      navigate("/login");
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const referralLink = `http://realstateinvest.xyz/register?invitation_code=${UserData.referralCode || ""}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Realstate Investment",
          text: "Join with my invitation link:",
          url: referralLink,
        });
      } catch {
        copyLink();
      }
    } else {
      copyLink();
    }
  };

  const questRewards = [
    { id: 1, text: "Inviting activation of 20", reward: "₹ 1600.00", progress: { current: 4, total: 20 } },
    { id: 2, text: "Inviting activation of 70", reward: "₹ 5000.00", progress: { current: 4, total: 70 } },
    { id: 3, text: "Inviting activation of 200", reward: "₹ 13000.00", progress: { current: 4, total: 200 } },
    { id: 4, text: "Inviting activation of 500", reward: "₹ 50000.00", progress: { current: 4, total: 500 } },
    { id: 5, text: "Inviting activation of 2000", reward: "₹ 180000.00", progress: { current: 4, total: 2000 } },
    { id: 6, text: "Inviting activation of 5000", reward: "₹ 500000.00", progress: { current: 4, total: 5000 } },
    { id: 7, text: "Inviting activation of 10000", reward: "₹ 1000000.00", progress: { current: 4, total: 10000 } },
  ];

  return (
    <>
      <div className="page-container">
        <header className="topbar1">
          <div className="topbar-brand">
            <div className="logo-circle1">
              <img src="/logo.jpg" alt="Logo" className="logo-img" />
            </div>
            <div>
              <h1 className="topbar-title">Realstate Investment</h1>
              <p className="topbar-sub">Portfolio Desk</p>
            </div>
          </div>
          <span className="topbar-pill">Team {TeamSize}</span>
        </header>

        <section className="home-hero-grid">
          <div className="card1 wallet-card">
            <div className="wallet-head">
              <span className="wallet-title-wrap">
                <Wallet size={18} />
                <h3>Main Wallet</h3>
              </span>
              <span className="wallet-badge">INR</span>
            </div>

            <div className="wallet-info">
              <div className="wallet-metric">
                <p className="label">Your Balance</p>
                <p className="balance">₹{balance}</p>
              </div>
              <div className="wallet-metric">
                <p className="label">Total Profit</p>
                <p className="balance">₹{withdraw}</p>
              </div>
            </div>

            <div className="button-row">
              <button onClick={() => navigate("/recharge")} className="card-button">
                Recharge
              </button>
              <button onClick={() => navigate("/withdraw")} className="card-button">
                Withdraw
              </button>
            </div>
          </div>

          <div className="side-stack">
            <div className="icon-grid">
              <button type="button" className="grid-item" onClick={() => navigate("/teams")}>
                <Users size={20} className="grid-icon" />
                <span>Teams</span>
              </button>

              <button type="button" className="grid-item" onClick={() => navigate("/orders")}>
                <ShoppingBag size={20} className="grid-icon" />
                <span>Orders</span>
              </button>
            </div>

            <div className="card1 lucky-draw-card">
              <div className="lucky-top">
                <span className="icon-badge">
                  <Gift size={18} />
                </span>
                <div>
                  <h3>Lucky Draw</h3>
                  <p className="label">Spin for bonus credits</p>
                </div>
              </div>
              <button
                onClick={() => navigate("/luckydraw", { state: UserData?._id })}
                className="full-button go-button"
              >
                Go
              </button>
            </div>
          </div>
        </section>

        <PopupCard />

        <section className="card1 invitation-card">
          <div className="card-header">
            <div className="invite-title-group">
              <span className="icon-badge">
                <Share2 size={18} />
              </span>
              <div>
                <h3>Invite &amp; Share</h3>
                <p className="label">Share your referral code with partners</p>
              </div>
            </div>
            <button onClick={() => navigate("/teams")} className="link-button">
              <span>My team</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="invite-link-bar">
            <p className="link-text">{referralLink}</p>
          </div>

          <div className="invite-actions">
            <button onClick={copyLink} className="full-button copy-button">
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? "Copied" : "Copy Link"}</span>
            </button>
            <button type="button" onClick={handleNativeShare} className="full-button share-outline-btn">
              <Share2 size={16} />
              <span>Share</span>
            </button>
          </div>
        </section>

        <section className="home-lower-grid">
          <LiveProof />

          <div className="card1 quest-rewards-card">
            <div className="quest-head">
              <div className="quest-title-wrap">
                <span className="icon-badge">
                  <Award size={18} />
                </span>
                <h3>Quest Rewards</h3>
              </div>
              <span className="quest-count">{questRewards.length} Tiers</span>
            </div>

            {questRewards.map((quest) => {
              const pct = Math.min((TeamSize / quest.progress.total) * 100, 100);
              return (
                <div key={quest.id} className="quest-item">
                  <div className="quest-icon-badge">
                    <Award size={16} />
                  </div>
                  <div className="quest-content">
                    <div className="quest-row-top">
                      <p className="quest-text">{quest.text}</p>
                      <p className="quest-reward">{quest.reward}</p>
                    </div>
                    <div className="quest-progress-bar-container">
                      <div
                        className="quest-progress-bar-fill"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="quest-progress">
                      {TeamSize}/{quest.progress.total}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <BottomBar activeTab={activeTab} onSelect={setActiveTab} />
      </div>

      <Support />
    </>
  );
};

export default HomePage;