import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import "./Password.css";
import { API_BASE_URL, SECRET_KEY, sendOtp } from "../api";
import Cookies from "js-cookie";
import CryptoJS from "crypto-js";
import pako from "pako";

function Password() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");

  const handleSendOtp = async () => {
    if (!phone) return alert("Please enter phone number");

    try {
      const data = await sendOtp(phone);

      if (data.success) {
        setOtpSent(true);
        setGeneratedOtp(data?.data?.otp || "123456");
        alert("OTP sent successfully!");
      } else {
        alert(data?.data?.data?.message?.[0] || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      alert("Error sending OTP");
    }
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
    if (!newPassword) return alert("Enter new password");

    try {
      const res = await fetch(`${API_BASE_URL}api/users/forget-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          type: "password",
          confirmPassword: newPassword,
        }),
      });
      const data = await res.json();

      if (data.token && data.user) {
        const jsonString = JSON.stringify(data.user);
        const compressed = pako.deflate(jsonString);
        const compressedBase64 = btoa(String.fromCharCode(...compressed));
        const encryptedUser = CryptoJS.AES.encrypt(
          compressedBase64,
          SECRET_KEY,
        ).toString();

        const base64url = encryptedUser
          .replace(/\+/g, "-")
          .replace(/\//g, "_")
          .replace(/=+$/, "");

        Cookies.set("tredingWeb", data.token, { expires: 7, path: "/" });
        Cookies.set("tredingWebUser", base64url, { expires: 7, path: "/" });

        localStorage.setItem("userData", JSON.stringify(base64url));

        alert(data.message || "Login successful");

        setTimeout(() => {
          navigate("/home");
        }, 200);
      } else {
        alert(data.message || "Failed to update password");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating password");
    }
  };

  return (
    <div id="change-password-screen" className="cpwd-page">
      <div className="cpwd-shell">
        <header className="cpwd-header">
          <button
            type="button"
            className="cpwd-back-btn"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="cpwd-header-copy">
            <p className="cpwd-eyebrow">Security Desk</p>
            <h1 className="cpwd-title">Change Password</h1>
          </div>
        </header>

        <form className="cpwd-card" onSubmit={handleSubmit}>
          {!otpSent && (
            <>
              <label htmlFor="cpwd-phone" className="cpwd-label">
                Phone Number
              </label>
              <input
                id="cpwd-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter phone number"
                className="cpwd-input"
              />
              <button
                type="button"
                className="cpwd-submit-btn"
                onClick={handleSendOtp}
              >
                Send OTP
              </button>
            </>
          )}

          {otpSent && !otpVerified && (
            <>
              <label htmlFor="cpwd-otp" className="cpwd-label">
                Enter OTP
              </label>
              <input
                id="cpwd-otp"
                type="tel"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter OTP"
                className="cpwd-input"
              />
              <button
                type="button"
                className="cpwd-submit-btn"
                onClick={handleVerifyOtp}
              >
                Verify OTP
              </button>
            </>
          )}

          {otpVerified && (
            <>
              <label htmlFor="cpwd-new" className="cpwd-label">
                New Password
              </label>
              <div className="cpwd-input-wrap">
                <input
                  id="cpwd-new"
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="cpwd-input"
                />
                <button
                  type="button"
                  className="cpwd-toggle-btn"
                  onClick={() => setShowNew(!showNew)}
                  aria-label="Toggle new password visibility"
                >
                  {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <button type="submit" className="cpwd-submit-btn">
                Update Password
              </button>
            </>
          )}
        </form>

        <div className="cpwd-note">
          <h2 className="cpwd-note-title">Account Security</h2>
          <p className="cpwd-note-text">
            After verification, your session cookies and local account state are
            refreshed automatically before redirecting to home.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Password;
