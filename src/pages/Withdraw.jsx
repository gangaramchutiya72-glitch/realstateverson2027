import React, { useEffect, useState } from "react";
import "./Withdraw.css";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";

import {
  addBankDetails,
  GetBankDetails,
  SECRET_KEY,
  updateBankDetails,
  withdrawReq,
} from "../api";
import CryptoJS from "crypto-js";
import Cookies from "js-cookie";
import pako from "pako";

const Withdraw = () => {
  const navigate = useNavigate();

  const [bankDetails, setBankDetails] = useState(null);
  const [hasBankDetails, setHasBankDetails] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [userId, setUserId] = useState("");
  const [holderName, setHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [upiId, setUpiId] = useState("");

  const [tradePassword, setTradePassword] = useState("");
  const [BUpTRadePassword, setBUpTRadePassword] = useState("");
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [balance, setBalance] = useState(0);
  const [responseMessage, setResponseMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const getUserId = async () => {
    const encryptedUser = Cookies.get("2ndtredingWebUser");
    if (encryptedUser) {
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

      setUserId(UserData?._id);
      setIsLoading(false);
      return UserData?._id;
    }
    setIsLoading(false);
    return null;
  };

  const fetchBankDetails = async () => {
    try {
      const id = await getUserId();
      if (!id) return;
      const res = await GetBankDetails(id);

      if (res.data.bankDetails && Object.keys(res.data.bankDetails).length > 0) {
        setHasBankDetails(true);
        setBankDetails(res.data.bankDetails);
        setHolderName(res.data.bankDetails.holderName || "");
        setAccountNumber(res.data.bankDetails.accountNumber || "");
        setIfscCode(res.data.bankDetails.ifscCode || "");
        setBankName(res.data.bankDetails.bankName || "");
        setUpiId(res.data.bankDetails.upiId || "");
        setBalance(res.data.Withdrawal || 0);
      } else {
        setHasBankDetails(false);
        setBalance(res.data.Withdrawal || 0);
      }
    } catch (err) {
      setResponseMessage({
        type: "error",
        message: err.response?.data?.message || "Failed to fetch bank details",
      });
    }
  };

  useEffect(() => {
    fetchBankDetails();
  }, []);

  const handleAddBank = async () => {
    if (!holderName || !accountNumber || !ifscCode || !bankName) {
      return alert("Fill all required fields");
    }
    try {
      const res = await addBankDetails({
        userId,
        holderName,
        accountNumber,
        ifscCode,
        bankName,
        upiId,
      });
      setHasBankDetails(true);
      setBankDetails(res?.bankDetails);
      setIsAdding(false);
      setResponseMessage({ type: "success", message: res.message });
    } catch (err) {
      setResponseMessage({
        type: "error",
        message: err.response?.message || "Failed to add bank details",
      });
    }
  };

  const handleUpdateBank = async () => {
    if (!BUpTRadePassword) {
      return alert("Enter trade password to update bank details");
    }
    try {
      const res = await updateBankDetails({
        userId,
        tradePassword: BUpTRadePassword,
        bankDetails: { holderName, accountNumber, ifscCode, bankName, upiId },
      });

      setBankDetails(res?.data?.bankDetails);
      setResponseMessage({ type: "success", message: res.data.message });
      setBUpTRadePassword("");
      setIsEditing(false);
    } catch (err) {
      setResponseMessage({
        type: "error",
        message: err.response?.data?.message || "Bank update failed",
      });
    }
  };

  const handleWithdrawal = async () => {
    if (!withdrawalAmount || !tradePassword) {
      return alert("Enter amount and trade password");
    }
    try {
      const res = await withdrawReq({
        userId,
        tradePassword,
        amount: withdrawalAmount,
        bankDetails,
      });
      setBalance((prev) => prev - withdrawalAmount);
      setTradePassword("");
      setWithdrawalAmount("");
      setResponseMessage({ type: "success", message: res.data.message });
    } catch (err) {
      console.log(err.message);
      setResponseMessage({
        type: "error",
        message: err.message || "Withdrawal failed",
      });
    }
  };

  return (
    <div id="withdraw-screen" className="wd-page">
      <header className="wd-topbar">
        <button
          type="button"
          className="wd-back-btn"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <ArrowLeft size={18} color="#1f2421" />
        </button>

        <div className="wd-title-group">
          <span className="wd-eyebrow">Payout Desk</span>
          <h1 className="wd-title">Withdraw</h1>
        </div>

        <span className="wd-status-chip">
          <ShieldCheck size={14} />
          <span>Bank</span>
        </span>
      </header>

      <main className="wd-main">
        <section className="wd-card">
          <div className="wd-balance-banner">
            <span className="wd-balance-label">Withdrawal Balance:</span>
            <span className="wd-balance-amount">₹ {balance || 0}</span>
          </div>

          <div className="wd-form-stack">
            {responseMessage && (
              <div className={`wd-alert wd-alert--${responseMessage.type}`}>
                {responseMessage.message}
              </div>
            )}

            {!hasBankDetails ? (
              <>
                {!isAdding ? (
                  <button
                    type="button"
                    className="wd-btn-primary"
                    onClick={() => setIsAdding(true)}
                  >
                    + Add Bank Details
                  </button>
                ) : (
                  <div className="wd-bank-panel">
                    <input
                      type="text"
                      className="wd-input"
                      placeholder="Account Holder Name"
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                    />
                    <input
                      type="number"
                      className="wd-input"
                      placeholder="Account Number"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                    />
                    <input
                      type="text"
                      className="wd-input"
                      placeholder="IFSC Code"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value)}
                    />
                    <input
                      type="text"
                      className="wd-input"
                      placeholder="Bank Name"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                    />
                    <input
                      type="text"
                      className="wd-input"
                      placeholder="UPI ID (Optional)"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                    />
                    <div className="wd-actions-row">
                      <button
                        type="button"
                        onClick={handleAddBank}
                        className="wd-btn-primary"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAdding(false)}
                        className="wd-btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="wd-bank-panel">
                <span className="wd-bank-heading">My Bank Details</span>
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      className="wd-input"
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                      placeholder="Holder Name"
                    />
                    <input
                      type="number"
                      className="wd-input"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="Account Number"
                    />
                    <input
                      type="text"
                      className="wd-input"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value)}
                      placeholder="IFSC Code"
                    />
                    <input
                      type="text"
                      className="wd-input"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="Bank Name"
                    />
                    <input
                      type="text"
                      className="wd-input"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="UPI ID (Optional)"
                    />
                    <input
                      type="password"
                      className="wd-input"
                      placeholder="Trade Password"
                      value={BUpTRadePassword}
                      onChange={(e) => setBUpTRadePassword(e.target.value)}
                    />
                    <div className="wd-actions-row">
                      <button
                        type="button"
                        onClick={handleUpdateBank}
                        className="wd-btn-primary"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="wd-btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="wd-bank-line">
                      <b>Holder:</b> {bankDetails?.holderName ?? ""}
                    </p>
                    <p className="wd-bank-line">
                      <b>Account:</b> {bankDetails?.accountNumber ?? ""}
                    </p>
                    <p className="wd-bank-line">
                      <b>IFSC:</b> {bankDetails?.ifscCode ?? ""}
                    </p>
                    <p className="wd-bank-line">
                      <b>Bank:</b> {bankDetails?.bankName ?? ""}
                    </p>
                    {bankDetails?.upiId && (
                      <p className="wd-bank-line">
                        <b>UPI:</b> {bankDetails.upiId}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="wd-btn-secondary"
                    >
                      Edit
                    </button>
                  </>
                )}
              </div>
            )}

            {hasBankDetails && (
              <>
                <input
                  type="number"
                  className="wd-input"
                  placeholder="Withdrawal Amount"
                  value={withdrawalAmount}
                  onChange={(e) => setWithdrawalAmount(e.target.value)}
                />
                <input
                  type="password"
                  className="wd-input"
                  placeholder="Trade Password"
                  value={tradePassword}
                  onChange={(e) => setTradePassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleWithdrawal}
                  disabled={isLoading}
                  className="wd-btn-primary"
                >
                  {isLoading ? (
                    <Loader2 size={18} className="wd-spin" />
                  ) : (
                    "Apply Withdrawal"
                  )}
                </button>
              </>
            )}

            <div className="wd-rules">
              <h2 className="wd-rules-title">Explain</h2>
              <ol className="wd-rules-list">
                <li>Daily marketing from 00:00:00 to 23:59:59.</li>
                <li>Withdraw amount between 300 to 500000.</li>
                <li>Only one withdrawal per day.</li>
                <li>Withdrawal rate 5%.</li>
              </ol>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Withdraw;
