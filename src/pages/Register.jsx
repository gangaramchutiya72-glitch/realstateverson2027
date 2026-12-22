import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { registerUser, SECRET_KEY, sendOtpNoCheck } from "../api";
import CryptoJS from "crypto-js";
import Cookies from "js-cookie";
import "./Register.css";
import pako from "pako";

const HANDS_HOUSE_URL =
  "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1400&q=85";

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // --- State ---
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [refCode, setRefCode] = useState("");
  const [tradePassword, setTradePassword] = useState("");
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  // --- Auto fill referral code from URL ---
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const invite = params.get("invitation_code");
    if (invite) setRefCode(invite);
  }, [location.search]);

  // --- Send OTP ---
  const handleSendOtp = async () => {
    if (!phone) return alert("Please enter your phone number");

    try {
      setLoading(true);
      const data = await sendOtpNoCheck(phone);

      console.log("OTP Response:", data);

      if (data.success) {
        setOtpSent(true);
        setGeneratedOtp(data?.data?.otp || "123456");
        alert("OTP sent successfully!");
      } else {
        alert(data?.data?.message || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      alert("Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  // --- Verify OTP ---
  const handleVerifyOtp = () => {
    if (!otp) return alert("Enter OTP");
    if (otp == generatedOtp) {
      setOtpVerified(true);
      alert("OTP verified successfully!");
    } else {
      alert("Invalid OTP");
    }
  };

  // --- Register ---
  const handleRegister = async () => {
    if (!otpVerified) return alert("Please verify OTP first");
    if (!password || !tradePassword)
      return alert("Password and Trade Password are required");

    const userData = {
      phone,
      password,
      tradePassword,
      refCode: refCode || null,
      otp,
    };

    try {
      setLoading(true);
      const response = await registerUser(userData);

      if (response.token) {
        const jsonString = JSON.stringify(response.user);
        const compressed = pako.deflate(jsonString);
        const compressedBase64 = btoa(String.fromCharCode(...compressed));
        const encryptedUser = CryptoJS.AES.encrypt(
          compressedBase64,
          SECRET_KEY
        ).toString();

        const base64url = encryptedUser
          .replace(/\+/g, "-")
          .replace(/\//g, "_")
          .replace(/=+$/, "");

        Cookies.set("2ndtredingWeb", response.token, { expires: 7, path: "/" });
        Cookies.set("2ndtredingWebUser", base64url, { expires: 7, path: "/" });

        localStorage.setItem("userData", JSON.stringify(response.user));

        alert(response.message || "Registered successfully!");
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="reg-top-bar">
        <div className="reg-logo-circle">
          <img src="/logo.jpg" alt="Logo" className="reg-logo-img" />
        </div>
      </div>

      <div className="reg-banner-wrap">
        <img
          src={HANDS_HOUSE_URL}
          alt="Real estate key and home presentation"
          className="reg-banner-img"
        />
      </div>

      <div className="reg-card">
        <div className="reg-card-header">
          <h2 className="reg-title">Register</h2>
          <span className="reg-step-badge">
            {otpVerified ? "Verified" : otpSent ? "OTP Sent" : "Step 1"}
          </span>
        </div>

        <div className="reg-form-stack">
          {/* Phone + Send OTP */}
          <div className="reg-field">
            <label htmlFor="reg-phone" className="reg-label">
              Mobile Number
            </label>
            <div
              className={`reg-input-box ${otpVerified ? "is-disabled" : ""}`}
            >
              <span className="reg-prefix">+91</span>
              <input
                id="reg-phone"
                type="text"
                inputMode="tel"
                className="reg-input"
                placeholder="Please enter your number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={otpVerified}
              />
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading || otpSent || otpVerified}
                className={`reg-inline-btn ${
                  otpVerified ? "is-verified" : otpSent ? "is-sent" : ""
                }`}
              >
                {loading
                  ? "Sending..."
                  : otpVerified
                  ? "Verified"
                  : "Send OTP"}
              </button>
            </div>
          </div>

          {/* OTP Input */}
          {otpSent && !otpVerified && (
            <div className="reg-field">
              <label htmlFor="reg-otp" className="reg-label">
                Verification OTP
              </label>
              <div className="reg-input-box">
                <input
                  id="reg-otp"
                  type="text"
                  inputMode="numeric"
                  className="reg-input"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  className="reg-inline-btn"
                >
                  Verify
                </button>
              </div>
            </div>
          )}

          {/* Password Fields */}
          <div className="reg-field">
            <label htmlFor="reg-password" className="reg-label">
              Password
            </label>
            <div
              className={`reg-input-box ${!otpVerified ? "is-disabled" : ""}`}
            >
              <input
                id="reg-password"
                type="password"
                className="reg-input"
                placeholder="Please enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!otpVerified}
              />
            </div>
          </div>

          <div className="reg-field">
            <label htmlFor="reg-trade-password" className="reg-label">
              Trade Password
            </label>
            <div
              className={`reg-input-box ${!otpVerified ? "is-disabled" : ""}`}
            >
              <input
                id="reg-trade-password"
                type="password"
                className="reg-input"
                placeholder="Please enter your trade password"
                value={tradePassword}
                onChange={(e) => setTradePassword(e.target.value)}
                disabled={!otpVerified}
              />
            </div>
          </div>

          <div className="reg-field">
            <label htmlFor="reg-ref-code" className="reg-label">
              Invitation Code
            </label>
            <div
              className={`reg-input-box ${!otpVerified ? "is-disabled" : ""}`}
            >
              <input
                id="reg-ref-code"
                type="text"
                className="reg-input"
                placeholder="Enter Invitation Code"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                disabled={!otpVerified}
              />
            </div>
          </div>

          <button
            type="button"
            className="reg-submit-btn"
            onClick={handleRegister}
            disabled={!otpVerified || loading}
          >
            {loading ? "Please wait..." : "Register"}
          </button>
        </div>

        <div className="reg-footer">
          <span>Already have an account?</span>
          <button
            type="button"
            className="reg-login-link"
            onClick={() => navigate("/login")}
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
