import React, { useState, useEffect, useRef } from "react";
import {
  Smile,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowLeft,
  Smartphone,
  QrCode,
} from "lucide-react";
import "./pay.css";
import { getRandomUPI, QRrandom, RechargeBalence, SECRET_KEY } from "../api";
import { useLocation, useNavigate } from "react-router-dom";
import CryptoJS from "crypto-js";
import Cookies from "js-cookie";
import pako from "pako";
import UpiQrCode from "./UpiQrCode";

const QRCode = async () => {
  const res = await QRrandom();
  if (!res?.ok) return null;
  const selectedItem = await res.json();
  return {
    filename: selectedItem.filename,
    url: selectedItem.url,
  };
};

const Pay = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [, setQrCodeUrl] = useState("");
  const [, setQrImageName] = useState("");
  const [upiId, setUpiId] = useState("");
  const [payeeName, setPayeeName] = useState("Guest Name");
  const [utr, setUtr] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [price] = useState(location.state ?? 0);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [timer, setTimer] = useState(300);
  const [user, setUser] = useState(null);
  const timerRef = useRef(null);

  const fetchQRCode = async () => {
    setMessage({ text: "Fetching latest QR code...", type: "info" });
    try {
      const data = await QRCode();
      if (data) {
        setQrCodeUrl(data.url || "");
        setQrImageName(data.filename || "");
        setMessage({
          text: "QR code ready. Complete payment and submit your UTR reference.",
          type: "info",
        });
      }
    } catch {
      setMessage({
        text: "Failed to load QR code. Please refresh.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getUserData = async () => {
    const encryptedUser = Cookies.get("2ndtredingWebUser");
    if (!encryptedUser) return;

    try {
      const base64 = encryptedUser.replace(/-/g, "+").replace(/_/g, "/");
      const decryptedBase64 = CryptoJS.AES.decrypt(base64, SECRET_KEY).toString(
        CryptoJS.enc.Utf8
      );
      if (!decryptedBase64) return;

      const binaryString = atob(decryptedBase64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i += 1) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const decompressed = pako.inflate(bytes, { to: "string" });
      const data = JSON.parse(decompressed);
      setUser(data);
      if (!data?._id) navigate("/login");
    } catch (err) {
      console.error("Failed to parse session user:", err);
    }
  };

  const isMobileDevice = () =>
    /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );

  const initiatePayment = (appName) => {
    let currentAmount = String(price).trim();

    if (!upiId) {
      setMessage({ text: "UPI ID is missing. Cannot proceed.", type: "error" });
      return;
    }

    if (!currentAmount || parseFloat(currentAmount) <= 0) {
      currentAmount = "1.00";
    }

    const formattedAmount = parseFloat(currentAmount).toFixed(2);
    const transactionNote = `Recharge for User ${user?._id || "Guest"} via ${appName}`;

    const params = new URLSearchParams();
    params.append("pa", upiId);
    params.append("pn", payeeName);
    params.append("am", formattedAmount);
    params.append("cu", "INR");
    params.append("tn", transactionNote);

    if (appName === "Paytm") {
      const intentUrl = `intent://upi/pay?${params.toString()}#Intent;scheme=paytm;package=net.one97.paytm;end;`;

      if (isMobileDevice()) {
        window.location.href = intentUrl;
        setTimeout(() => {
          setMessage({
            text: "Paytm app not detected. Opening Paytm website...",
            type: "info",
          });
          window.open("https://paytm.com/", "_blank");
        }, 2500);
        setMessage({
          text: `Opening Paytm app to pay ₹${formattedAmount}...`,
          type: "info",
        });
      } else {
        window.open("https://paytm.com/", "_blank");
        setMessage({
          text: "Opening Paytm website. Please scan QR or pay manually.",
          type: "info",
        });
      }
      return;
    }

    const schemeBase = appName === "PhonePe" ? "phonepe://pay?" : "upi://pay?";
    const upiUrl = schemeBase + params.toString();

    if (isMobileDevice()) {
      window.location.href = upiUrl;
      setTimeout(() => {
        setMessage({
          text: `${appName} not detected. Opening website instead...`,
          type: "info",
        });
        if (appName === "PhonePe") {
          window.open("https://www.phonepe.com/", "_blank");
        }
      }, 2500);
      setMessage({
        text: `Opening ${appName} app to pay ₹${formattedAmount}...`,
        type: "info",
      });
    } else if (appName === "PhonePe") {
      window.open("https://www.phonepe.com/", "_blank");
      setMessage({
        text: "Opening PhonePe website. Please scan QR or pay manually.",
        type: "info",
      });
    } else {
      setMessage({
        text: "Could not determine redirect URL.",
        type: "error",
      });
    }
  };

  const getUPI = async () => {
    const res = await getRandomUPI();
    if (res?.success) {
      setUpiId(res?.data?.upiId || "Q065208051@ybl");
      setPayeeName(res?.data?.payeeName || "Guest Name");
    }
  };

  useEffect(() => {
    getUPI();
    getUserData();
    fetchQRCode();
    setTimer(300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    if (timer === 0) {
      getUPI();
      fetchQRCode();
      setTimer(300);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer]);

  const minutes = Math.floor(timer / 60);
  const seconds = timer % 60;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);

    setMessage({ text: "Submitting UTR for verification...", type: "info" });
    try {
      const payload = { userId: user?._id, amount: price, utr, qrCodeUrl: utr };
      const res = await RechargeBalence(payload);

      if (!res?.status) throw new Error("Payment request failed");

      setMessage({
        text: "Payment submitted successfully! Awaiting approval.",
        type: "success",
      });
      setUtr("");
      setTimeout(() => navigate(-1), 1000);
    } catch (error) {
      setMessage({
        text: `Submission failed: ${error.message || "Server error."}`,
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const MessageDisplay = ({ text, type }) => {
    if (!text) return null;
    let icon;
    let modifier = "pay-msg--info";
    if (type === "success") {
      icon = <CheckCircle size={17} />;
      modifier = "pay-msg--success";
    } else if (type === "error") {
      icon = <AlertTriangle size={17} />;
      modifier = "pay-msg--error";
    } else {
      icon = <Smile size={17} />;
    }

    return (
      <div className={`pay-msg ${modifier}`}>
        {icon}
        <span>{text}</span>
      </div>
    );
  };

  return (
    <div id="recharge-pay-screen" className="pay-page">
      <div className="pay-shell">
        <header className="pay-topbar">
          <div className="pay-topbar-left">
            <button
              type="button"
              className="pay-back-btn"
              onClick={() => navigate(-1)}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <p className="pay-eyebrow">Checkout Desk</p>
              <h1 className="pay-title">Recharge</h1>
            </div>
          </div>
          <span className="pay-amount-chip">₹{price}</span>
        </header>

        <div className="pay-grid">
          <section className="pay-panel" aria-label="Payment apps and UTR">
            <div className="pay-section-head">
              <h2 className="pay-section-title">Quick UPI Apps</h2>
            </div>

            <div className="pay-apps-grid">
              <button
                type="button"
                className="pay-app-btn"
                onClick={() => initiatePayment("Paytm")}
              >
                <span className="pay-app-badge" aria-hidden="true">
                  <Smartphone size={17} />
                </span>
                <span className="pay-app-meta">
                  <span>Paytm</span>
                  <span className="pay-app-sub">UPI Intent</span>
                </span>
              </button>

              <button
                type="button"
                className="pay-app-btn"
                onClick={() => initiatePayment("PhonePe")}
              >
                <span className="pay-app-badge" aria-hidden="true">
                  <QrCode size={17} />
                </span>
                <span className="pay-app-meta">
                  <span>PhonePe</span>
                  <span className="pay-app-sub">UPI App</span>
                </span>
              </button>
            </div>

            <div className="pay-section-head">
              <h2 className="pay-section-title">Submit UTR Reference</h2>
            </div>

            <form className="pay-form" onSubmit={handleSubmit}>
              <label htmlFor="pay-utr-input" className="pay-label">
                Transaction Reference / UTR
              </label>
              <input
                id="pay-utr-input"
                type="text"
                className="pay-input"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="Enter your UTR number"
                required
                disabled={isLoading || message.type === "success"}
              />
              <button
                type="submit"
                className="pay-submit-btn"
                disabled={isLoading || !utr.trim() || message.type === "success"}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="pay-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  "Submit UTR"
                )}
              </button>
            </form>

            <MessageDisplay text={message.text} type={message.type} />
          </section>

          <section className="pay-panel" aria-label="QR code scan">
            <div className="pay-section-head">
              <h2 className="pay-section-title">Scan QR Code</h2>
              <span className="pay-timer-pill">
                <Clock size={13} />
                {minutes}:{seconds.toString().padStart(2, "0")}
              </span>
            </div>

            <div className="pay-qr-stage">
              <div className="pay-qr-frame">
                {!upiId ? (
                  <div className="pay-qr-loading">
                    <Loader2 className="pay-spin" />
                    <span>Loading QR...</span>
                  </div>
                ) : (
                  <UpiQrCode upiId={upiId} />
                )}
              </div>

              <div className="pay-upi-strip">
                <span className="pay-upi-label">UPI ID</span>
                <span className="pay-upi-value">{upiId || "Loading..."}</span>
              </div>

              <div className="pay-warning">
                Do not reuse the same QR code across multiple recharge attempts.
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Pay;
