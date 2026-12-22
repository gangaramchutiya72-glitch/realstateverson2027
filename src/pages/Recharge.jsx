import React, { useState } from "react";
import { ArrowLeft, ShieldCheck, Wallet } from "lucide-react";
import "./Recharge.css";
import { useNavigate } from "react-router-dom";

const Recharge = () => {
  const navigate = useNavigate();

  const quickAmounts = [
    100, 200, 300, 500, 1000, 1200, 1500,
    2000, 2500, 3000, 4000, 5000,
  ];

  const explanations = [
    "Please do not modify the deposit amount unauthorized modification of the deposit amount will result in the deposit not being credited.",
    "Each deposit requires payment to be initiated through this page, please do not save the payment.",
    "Deposit received within 5 minutes, if not received within 5 minutes, please contact online customer service for processing.",
    "Due to too many deposit users, please try multiple times to obtain the deposit link or try again after a period of time.",
  ];

  const [amount, setAmount] = useState("");

  const handleQuickAmount = (amt) => {
    setAmount(amt);
  };

  const handleRecharge = () => {
    if (!amount) {
      alert("Please select an amount and a channel.");
      return;
    }
    navigate("/pay", { state: amount });
  };

  return (
    <div id="recharge-screen" className="rcg-page">
      <header className="rcg-topbar">
        <button
          type="button"
          className="rcg-back-btn"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <ArrowLeft size={18} color="#1f2421" />
        </button>

        <div className="rcg-title-group">
          <span className="rcg-eyebrow">Funding Desk</span>
          <h1 className="rcg-title">Recharge</h1>
        </div>

        <span className="rcg-status-chip">
          <ShieldCheck size={14} />
          <span>Direct</span>
        </span>
      </header>

      <div className="rcg-grid">
        <section className="rcg-card">
          <div className="rcg-input-panel">
            <div className="rcg-label-row">
              <label htmlFor="rcg-amount-input" className="rcg-label">
                Deposit Amount
              </label>
              <span className="rcg-currency-tag">INR · ₹</span>
            </div>

            <div className="rcg-field-wrap">
              <Wallet size={18} className="rcg-field-icon" />
              <input
                id="rcg-amount-input"
                type="number"
                placeholder="Enter amount (e.g. 1000)"
                className="rcg-amount-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          <div className="rcg-presets-section">
            <span className="rcg-caption">Quick Presets</span>
            <div className="rcg-presets-grid">
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className={`rcg-preset-btn ${Number(amount) === amt ? "is-selected" : ""}`}
                  onClick={() => handleQuickAmount(amt)}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>

          <div className="rcg-cta-bar">
            <div className="rcg-summary">
              <span>Selected</span>
              <strong>{amount ? `₹${amount}` : "Not set"}</strong>
            </div>
            <button type="button" className="rcg-submit-btn" onClick={handleRecharge}>
              Recharge Now
            </button>
          </div>
        </section>

        <aside className="rcg-guidelines">
          <h3>Settlement Guidelines</h3>
          <ol>
            {explanations.map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
};

export default Recharge;
