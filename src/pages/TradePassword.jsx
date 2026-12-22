import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./TradePassword.css";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { API_BASE_URL, sendOtp } from "../api";

function TradePassword() {
  const navigate = useNavigate();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  const [tradePassword, setTradePassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showTradePass, setShowTradePass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleSendOtp = async () => {
    if (!phone) return alert("Please enter phone number");
    setLoading(true);
    try {
      const data = await sendOtp(phone);
      if (data.success) {
        setOtpSent(true);
        setGeneratedOtp(data?.data?.otp || "123456");
        setTimer(60);
        alert("OTP sent successfully!");
      } else {
        alert(data?.data?.data?.message?.[0] || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      alert("Error sending OTP");
    }
    setLoading(false);
  };

  const handleVerifyOtp = () => {
    if (!otp) return alert("Enter OTP");

    // eslint-disable-next-line eqeqeq
    if (otp == generatedOtp) {
      setOtpVerified(true);
      alert("OTP verified! You can now set new password.");
    } else {
      alert("Invalid OTP");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (tradePassword !== confirmPassword) {
      return alert("Passwords do not match!");
    }
    try {
      const res = await fetch(`${API_BASE_URL}api/users/Change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          type: "tradePassword",
          confirmPassword,
        }),
      });
      const data = await res.json();

      if (data.success) {
        alert("tradePassword updated successfully!");
        navigate(-1);
      } else {
        alert(data.message || "Failed to update tradePassword");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating tradePassword");
    }
  };

  return (
    <div id="trade-password-screen" className="tpwd-page">
      <div className="tpwd-shell">
        <header className="tpwd-header">
          <button
            type="button"
            className="tpwd-back-btn"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="tpwd-header-copy">
            <p className="tpwd-eyebrow">Security Desk</p>
            <h1 className="tpwd-title">Update Trade Password</h1>
          </div>
        </header>

        <form className="tpwd-card" onSubmit={handleSubmit}>
          {!otpSent && (
            <>
              <label htmlFor="tpwd-phone" className="tpwd-label">
                Number
              </label>
              <div className="tpwd-row">
                <input
                  id="tpwd-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your number"
                  className="tpwd-input"
                  required
                />
                <button
                  type="button"
                  className="tpwd-action-btn"
                  onClick={handleSendOtp}
                  disabled={loading || timer > 0}
                >
                  {loading ? "Sending..." : timer > 0 ? `Retry (${timer}s)` : "Send"}
                </button>
              </div>
            </>
          )}

          {otpSent && !otpVerified && (
            <>
              <label htmlFor="tpwd-otp" className="tpwd-label">
                Verification Code (OTP)
              </label>
              <div className="tpwd-row">
                <input
                  id="tpwd-otp"
                  type="tel"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP"
                  className="tpwd-input"
                />
                <button
                  type="button"
                  className="tpwd-action-btn"
                  onClick={handleVerifyOtp}
                >
                  Verify
                </button>
              </div>
            </>
          )}

          {otpVerified && (
            <>
              <label htmlFor="tpwd-new" className="tpwd-label">
                New Trade Password
              </label>
              <div className="tpwd-password-wrap">
                <input
                  id="tpwd-new"
                  type={showTradePass ? "text" : "password"}
                  value={tradePassword}
                  onChange={(e) => setTradePassword(e.target.value)}
                  placeholder="Enter new trade password"
                  className="tpwd-input"
                  required
                />
                <button
                  type="button"
                  className="tpwd-toggle-btn"
                  onClick={() => setShowTradePass(!showTradePass)}
                  aria-label="Toggle new trade password visibility"
                >
                  {showTradePass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <label htmlFor="tpwd-confirm" className="tpwd-label">
                Confirm Trade Password
              </label>
              <div className="tpwd-password-wrap">
                <input
                  id="tpwd-confirm"
                  type={showConfirmPass ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm trade password"
                  className="tpwd-input"
                  required
                />
                <button
                  type="button"
                  className="tpwd-toggle-btn"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <button
                type="submit"
                className="tpwd-submit-btn"
                disabled={!tradePassword || tradePassword !== confirmPassword}
              >
                Update Trade Password
              </button>
            </>
          )}
        </form>

        <div className="tpwd-note">
          <h2 className="tpwd-note-title">Security Note</h2>
          <p className="tpwd-note-text">
            Trade password is used for withdrawal and order authorizations. Verify
            your registered mobile number via OTP before setting a new value.
          </p>
        </div>
      </div>
    </div>
  );
}

export default TradePassword;
