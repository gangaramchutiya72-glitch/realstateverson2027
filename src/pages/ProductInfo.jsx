import React, { useState, useMemo, useEffect, useRef } from "react";
import { ChevronLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import CryptoJS from "crypto-js";
import "./ProductInfo.css";
import Cookies from "js-cookie";
import pako from "pako";
import { API_BASE_URL2, BuyProduct, getUserInfo, SECRET_KEY } from "../api";

const BuyCard = ({
  price,
  minShare,
  maxShare,
  dailyIncomePerShare,
  product,
  balance,
  user,
  isServiceStopped,
}) => {
  const isLocked = useRef(false);
  const navigate = useNavigate();
  const [shareCount, setShareCount] = useState(minShare);
  const [popup, setPopup] = useState({
    visible: false,
    success: false,
    message: "",
  });

  const durationValue = Number(product?.cycleValue) || 0;
  const totalDailyIncome = shareCount * (Number(dailyIncomePerShare) || 0);
  const totalMoney = totalDailyIncome * durationValue;
  const newPrice = (Number(price) || 0) * shareCount;

  const showPopup = (success, message, duration = 2500) => {
    setPopup({ visible: true, success, message });
    setTimeout(() => {
      setPopup((prev) => ({ ...prev, visible: false }));
    }, duration);
  };

  const handleBuy = async (qty, prod, amount) => {
    const currentBalance = Number(balance) || 0;
    const serviceStopped = Boolean(
      isServiceStopped ?? prod?.isServiceStopped ?? false
    );

    if (currentBalance <= 0 || amount > currentBalance) {
      showPopup(false, "Insufficient balance.");
      return;
    }

    if (prod?.purchaseType === "One time buy" && qty > 1) {
      showPopup(false, "Product is one time buy, quantity must be 1.");
      return;
    }

    if (serviceStopped) {
      showPopup(false, "Slot full.");
      return;
    }

    if (isLocked.current) return;
    isLocked.current = true;

    try {
      const res = await BuyProduct({
        userId: user?._id,
        quantity: qty,
        product: prod,
        TotalAmount: amount,
      });

      if (res?.data?.success) {
        showPopup(true, "Purchase successful.", 1000);
        setTimeout(() => {
          navigate(-1);
        }, 1000);
      } else {
        showPopup(false, res?.data?.message || "Purchase failed.");
      }
    } catch (err) {
      const errMsg = err?.response?.data?.message ?? "Internal Error";
      console.log(errMsg);
      showPopup(false, errMsg);
    } finally {
      setTimeout(() => {
        isLocked.current = false;
      }, 1000);
    }
  };

  return (
    <section className="pinfo-card">
      <div className="pinfo-price-row">
        <div>
          <span className="pinfo-muted-label">Price</span>
          <p className="pinfo-price-value">₹{newPrice.toFixed(2)}</p>
        </div>
        <span className="pinfo-chip pinfo-chip--cycle">
          {product?.cycleType === "hour" ? "Hourly Cycle" : "Daily Cycle"}
        </span>
      </div>

      <div className="pinfo-share-grid">
        <div>
          <label htmlFor="pinfo-share-slider" className="pinfo-muted-label">
            Buy Share
          </label>
          <div className="pinfo-share-header">
            <span className="pinfo-share-count">{shareCount}</span>
            <span className="pinfo-chip">Min {minShare}</span>
          </div>
          <input
            id="pinfo-share-slider"
            type="range"
            min={minShare}
            max={maxShare}
            value={shareCount}
            onChange={(e) => setShareCount(parseInt(e.target.value, 10))}
            className="pinfo-slider"
          />
          <div className="pinfo-minmax">
            <span>MIN {minShare}</span>
            <span>MAX {maxShare}</span>
          </div>
        </div>

        <div className="pinfo-income-box">
          <span className="pinfo-muted-label">
            {product?.cycleType === "hour" ? "Hourly Income" : "Daily Income"}
          </span>
          <p className="pinfo-income-value">₹{totalDailyIncome.toFixed(1)}</p>
        </div>
      </div>

      <div className="pinfo-cta-row">
        <p className="pinfo-total-text">
          Total Income
          <strong>₹{totalMoney}</strong>
        </p>
        <button
          type="button"
          onClick={() => handleBuy(shareCount, product, newPrice)}
          className="pinfo-buy-btn"
        >
          Buy Now
        </button>
      </div>

      {popup.visible && (
        <>
          <div
            role="alert"
            className={`pinfo-popup ${
              popup.success ? "pinfo-popup--success" : "pinfo-popup--fail"
            }`}
          >
            {popup.success ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            <span>{popup.message}</span>
          </div>

          <div
            className={`pinfo-banner ${
              popup.success ? "pinfo-banner--success" : "pinfo-banner--fail"
            }`}
          >
            {popup.success ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{popup.message}</span>
          </div>
        </>
      )}
    </section>
  );
};

const DetailRow = ({ label, value, accent = false }) => (
  <div className="pinfo-detail-row">
    <span className="pinfo-detail-label">{label}</span>
    <span className={accent ? "pinfo-detail-value--accent" : "pinfo-detail-value"}>
      {value}
    </span>
  </div>
);

const DetailCards = ({
  price,
  duration,
  dailyIncome,
  totalIncome,
  product,
  isdailyClaim,
}) => (
  <section className="pinfo-card">
    <h2 className="pinfo-section-title">Buy and upgrade vip1</h2>
    <div className="pinfo-detail-list">
      <DetailRow label="Is Daily Claim Product" value={isdailyClaim} accent />
      <DetailRow
        label="Price"
        value={`₹${(Number(price) || 0).toFixed(2)}`}
        accent
      />
      <DetailRow
        label="Revenue Duration"
        value={`${duration} ${product?.cycleType === "hour" ? "Hours" : "Days"}`}
      />
      <DetailRow
        label="Daily Income"
        value={`₹${(Number(dailyIncome) || 0).toFixed(1)}`}
        accent
      />
      <DetailRow
        label="Total Income"
        value={`₹${(Number(totalIncome) || 0).toFixed(1)}`}
      />
    </div>
  </section>
);

export default function ProductInfo() {
  const location = useLocation();
  const navigate = useNavigate();

  const product = location.state;
  const [explanations, setExplanations] = useState([]);
  const [balance, setbalance] = useState(0);
  const [user, setuser] = useState({});

  const isServiceStopped = Boolean(product?.isServiceStopped);

  const dailyIncome =
    Number(product?.cycleType === "hour" ? product?.hour : product?.daily) || 0;
  const durationDays = Number(product?.cycleValue) || 0;

  const PRODUCT_MOCK_DATA = useMemo(
    () => ({
      price: Number(product?.price) || 0,
      minShare: 1,
      maxShare: 10,
      dailyIncomePerShare: dailyIncome,
      revenueDurationDays: durationDays,
      productImageUrl: `${API_BASE_URL2}${product?.imageUrl || ""}`,
      needLevel: "VIP",
    }),
    [product?.price, product?.imageUrl, dailyIncome, durationDays]
  );

  const totalIncome = useMemo(
    () =>
      PRODUCT_MOCK_DATA.dailyIncomePerShare *
      PRODUCT_MOCK_DATA.revenueDurationDays,
    [
      PRODUCT_MOCK_DATA.dailyIncomePerShare,
      PRODUCT_MOCK_DATA.revenueDurationDays,
    ]
  );

  useEffect(() => {
    if (!product) {
      navigate(-1);
      return;
    }

    if (Array.isArray(product.productExplanation)) {
      setExplanations(product.productExplanation);
    }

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
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const decompressed = pako.inflate(bytes, { to: "string" });
        const data = JSON.parse(decompressed);
        setuser(data);

        if (data?._id) {
          const res = await getUserInfo(data._id);
          setbalance(res?.data?.users?.balance ?? 0);
        } else {
          navigate("/login");
        }
      } catch (err) {
        console.log("Failed to parse user cookie:", err);
      }
    };

    getUserData();
  }, [product, navigate]);

  if (!product) return null;

  return (
    <div id="product-info-screen" className="pinfo-page">
      <header className="pinfo-topbar">
        <button
          type="button"
          className="pinfo-back-btn"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <ChevronLeft size={20} color="#1f2421" />
        </button>

        <div className="pinfo-title-group">
          <span className="pinfo-eyebrow">Plan Details</span>
          <h1 className="pinfo-title">Buy Product</h1>
        </div>

        <div className="pinfo-balance-pill">
          <span>Balance</span>
          <strong>₹{balance ?? 0}</strong>
        </div>
      </header>

      <main className="pinfo-main">
        <div className="pinfo-hero-card">
          <img
            src={PRODUCT_MOCK_DATA.productImageUrl}
            alt={product?.productName || "item"}
            className="pinfo-hero-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://placehold.co/600x320/e6ebe6/3e4f40?text=Image+Not+Available";
            }}
          />
        </div>

        <BuyCard
          price={PRODUCT_MOCK_DATA.price}
          minShare={PRODUCT_MOCK_DATA.minShare}
          maxShare={PRODUCT_MOCK_DATA.maxShare}
          dailyIncomePerShare={PRODUCT_MOCK_DATA.dailyIncomePerShare}
          product={product}
          balance={balance}
          user={user}
          isServiceStopped={isServiceStopped}
        />

        <DetailCards
          price={PRODUCT_MOCK_DATA.price}
          duration={PRODUCT_MOCK_DATA.revenueDurationDays}
          dailyIncome={PRODUCT_MOCK_DATA.dailyIncomePerShare}
          totalIncome={totalIncome}
          product={product}
          isdailyClaim={product.isdailyClaim === true ? "Yes" : "No"}
        />

        <section className="pinfo-explain">
          <h3>Explain</h3>
          <ol>
            {explanations.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}