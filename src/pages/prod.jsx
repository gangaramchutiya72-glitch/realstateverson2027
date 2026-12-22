import React from "react";
import { API_BASE_URL2 } from "../api";

const formatCurrencyOrRaw = (value) => {
  const cleaned = (value ?? "").toString().replace(/,/g, "");
  const num = Number(cleaned);

  if (cleaned === "" || Number.isNaN(num)) {
    return value ?? "";
  }

  if (num >= 1000000) {
    return `₹${(num / 1000000).toFixed(1)}M`;
  }
  return `₹${num.toFixed(1)}`;
};

const MetricItem = ({ label, value, isPrimary = false, isLarge = false }) => {
  const rowStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0.52rem 0.15rem",
    borderBottom: isPrimary ? "none" : "1px solid #e6ebe6",
    gap: "0.75rem",
  };

  const labelStyle = {
    color: "#4b5563",
    fontWeight: isLarge ? "600" : "500",
    fontSize: isLarge ? "0.95rem" : "0.86rem",
  };

  const valueStyle = {
    fontWeight: "800",
    fontSize: isLarge ? "1.08rem" : "0.94rem",
    color: "#111827",
    whiteSpace: "nowrap",
  };

  return (
    <div className="prd-metric-row" style={rowStyle}>
      <span style={labelStyle}>{label}</span>
      <span style={valueStyle}>{formatCurrencyOrRaw(value)}</span>
    </div>
  );
};

const ProductCard = ({ productData, onBuy }) => {
  const {
    title,
    price,
    dailyEarnings,
    totalGain,
    durationDays,
    cycleType,
    img,
  } = productData;

  const cardStyle = {
    position: "relative",
    width: "100%",
    background: "linear-gradient(165deg, #ffffff 0%, #faf9f5 70%, #e6ebe6 100%)",
    borderRadius: "18px",
    overflow: "hidden",
    border: "1.5px solid #b8c4b8",
    boxShadow: "0 8px 20px rgba(31, 36, 33, 0.06)",
    display: "flex",
    flexDirection: "column",
  };

  const headerRowStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    padding: "0.85rem 1rem 0.55rem",
    borderBottom: "1px solid #e6ebe6",
  };

  const badgeStyle = {
    backgroundColor: "#dc2626",
    color: "#fef08a",
    fontSize: "0.76rem",
    fontWeight: "800",
    padding: "0.28rem 0.72rem",
    borderRadius: "999px",
    whiteSpace: "nowrap",
    flexShrink: 0,
  };

  const bodyGridStyle = {
    display: "grid",
    gridTemplateColumns: "minmax(112px, 140px) minmax(0, 1fr)",
    gap: "0.9rem",
    padding: "0.85rem 1rem",
    alignItems: "center",
  };

  const imageBoxStyle = {
    width: "100%",
    height: "126px",
    backgroundColor: "#e6ebe6",
    border: "1px solid #b8c4b8",
    borderRadius: "14px",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  const footerStyle = {
    padding: "0.75rem 1rem 0.95rem",
    backgroundColor: "#faf9f5",
    borderTop: "1px solid #e6ebe6",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
  };

  const priceMetaStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "0.1rem",
  };

  const buttonStyle = {
    padding: "0.68rem 1.35rem",
    background: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
    color: "#ffffff",
    borderRadius: "11px",
    fontWeight: "800",
    fontSize: "0.86rem",
    letterSpacing: "0.04em",
    border: "1.5px solid #991b1b",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(185, 28, 28, 0.25)",
    whiteSpace: "nowrap",
  };

  return (
    <article className="prd-card" style={cardStyle}>
      <div style={headerRowStyle}>
        <h3
          style={{
            margin: 0,
            fontSize: "1.02rem",
            fontWeight: "700",
            color: "#111827",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </h3>
        <span style={badgeStyle}>
          {durationDays} {cycleType === "hour" ? "Hours" : "Days"}
        </span>
      </div>

      <div style={bodyGridStyle}>
        <div style={imageBoxStyle}>
          <img
            src={`${API_BASE_URL2}${img}`}
            alt={title || "Product"}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://placehold.co/200x160/e6ebe6/3e4f40?text=Plan";
            }}
          />
        </div>

        <div style={{ minWidth: 0 }}>
          <MetricItem label="Plan Price" value={price} isPrimary />
          <MetricItem
            label={cycleType === "hour" ? "Hours Earning" : "Days Earning"}
            value={dailyEarnings}
          />
          <MetricItem
            label="Total Earning"
            value={totalGain}
            isPrimary
            isLarge
          />
        </div>
      </div>

      <div style={footerStyle}>
        <div style={priceMetaStyle}>
          <span
            style={{ fontSize: "0.72rem", color: "#4b5563", fontWeight: "600" }}
          >
            Starting From
          </span>
          <strong
            style={{
              fontSize: "1rem",
              color: "#111827",
              fontWeight: "800",
            }}
          >
            {formatCurrencyOrRaw(price)}
          </strong>
        </div>

        <button
          type="button"
          className="prd-buy-btn"
          style={buttonStyle}
          onClick={onBuy}
        >
          BUY NOW
        </button>
      </div>
    </article>
  );
};

export default ProductCard;
