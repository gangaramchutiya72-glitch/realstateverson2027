import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import "./ChangePassword.css";
import { API_BASE_URL } from "../api";
import Cookies from "js-cookie";

function ChangePassword() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!phone || !currentPassword || !newPassword) {
      return alert("Please fill all fields");
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}api/users/Change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          type: "password",
          currentPassword,
          confirmPassword: newPassword,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert("Password updated successfully! Please login");
        Cookies.remove("2ndtredingWeb");
        if (data.token) {
          Cookies.set("2ndtredingWeb", data.token, { expires: 7, path: "/" });
        }
        localStorage.setItem("userData", JSON.stringify(data.User));
        navigate("/login");
      } else {
        alert(data.message || "Failed to update password");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="change-password-page" className="cpwd-page">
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
          <label htmlFor="cp-phone" className="cpwd-label">
            Phone Number
          </label>
          <input
            id="cp-phone"
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
            className="cpwd-input"
          />

          <label htmlFor="cp-current" className="cpwd-label">
            Current Password
          </label>
          <div className="cpwd-input-wrap">
            <input
              id="cp-current"
              type={showCurrent ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="cpwd-input"
            />
            <button
              type="button"
              className="cpwd-toggle-btn"
              onClick={() => setShowCurrent(!showCurrent)}
              aria-label="Toggle current password visibility"
            >
              {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <label htmlFor="cp-new" className="cpwd-label">
            New Password
          </label>
          <div className="cpwd-input-wrap">
            <input
              id="cp-new"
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

          <button
            type="submit"
            disabled={submitting}
            className="cpwd-submit-btn"
          >
            {submitting ? "Updating..." : "Update Password"}
          </button>
        </form>

        <div className="cpwd-note">
          <h2 className="cpwd-note-title">Account Security</h2>
          <p className="cpwd-note-text">
            After updating your password, your current session token is
            refreshed and you will be redirected to the login screen.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ChangePassword;
