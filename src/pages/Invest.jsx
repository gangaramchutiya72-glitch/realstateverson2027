import React, { useState } from "react";
import { motion } from "framer-motion";
import "./Invest.css";
import { useNavigate } from "react-router-dom";
import ProductCard from "./prod";
import BottomBar from "./BottomBar";

export const getRankedProductsByTab = (
  productsList = [],
  tabName = "Basic",
  options = {}
) => {
  if (!Array.isArray(productsList)) return [];

  const { orderedIdsByTab = {}, customRankMap = {} } = options;

  let filtered = [];
  switch (tabName) {
    case "Basic":
      filtered = productsList.filter(
        (item) => item.badge === "popular" || item.badge === "non"
      );
      break;
    case "Normal":
      filtered = productsList.filter((item) => item.badge === "new");
      break;
    case "Vip":
      filtered = productsList.filter((item) => item.badge === "limited");
      break;
    default:
      filtered = productsList.filter(
        (item) => item.badge === "popular" || item.badge === "non"
      );
      break;
  }

  const tabOrderedIds = Array.isArray(orderedIdsByTab[tabName])
    ? orderedIdsByTab[tabName]
    : [];

  return [...filtered].sort((a, b) => {
    const idA = a?._id;
    const idB = b?._id;

    const indexA = tabOrderedIds.indexOf(idA);
    const indexB = tabOrderedIds.indexOf(idB);
    if (indexA !== -1 || indexB !== -1) {
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    }

    const hasCustomA =
      idA && Object.prototype.hasOwnProperty.call(customRankMap, idA);
    const hasCustomB =
      idB && Object.prototype.hasOwnProperty.call(customRankMap, idB);
    if (hasCustomA || hasCustomB) {
      const rankA = hasCustomA ? Number(customRankMap[idA]) : -Infinity;
      const rankB = hasCustomB ? Number(customRankMap[idB]) : -Infinity;
      if (rankA !== rankB) {
        return rankB - rankA;
      }
    }

    const rawPrioA = Number(a?.priority);
    const rawPrioB = Number(b?.priority);
    const prioA = Number.isFinite(rawPrioA) ? rawPrioA : -Infinity;
    const prioB = Number.isFinite(rawPrioB) ? rawPrioB : -Infinity;
    if (prioA !== prioB) {
      return prioB - prioA;
    }

    const dateA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateB - dateA;
  });
};

const Invest = ({ products = [] }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Basic");
  const [activeNav, setActiveNav] = useState("invest");

  const cardVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: "easeOut" },
    },
  };

  const rankedProducts = getRankedProductsByTab(products, activeTab);

  const buyitem = (product) => {
    navigate("/ProductInfo", { state: product });
  };

  const getCalculatedTotalGain = (product) => {
    const perUnitIncome =
      Number(product.cycleType === "hour" ? product.hour : product.daily) || 0;
    const duration = Number(product.cycleValue) || 0;

    if (perUnitIncome > 0 && duration > 0) {
      return perUnitIncome * duration;
    }

    return (
      Number(
        product.cycleType === "hour"
          ? product.totalIncomeHour
          : product.totalIncomeDay
      ) || 0
    );
  };

  return (
    <>
      <div id="invest-screen" className="inv-page">
        <header className="inv-topbar">
          <div className="inv-title-group">
            <span className="inv-eyebrow">Portfolio Desk</span>
            <h1 className="inv-title">My Order</h1>
          </div>
          <span className="inv-count-chip">{rankedProducts.length} Plans</span>
        </header>

        <div className="inv-tabs" role="tablist" aria-label="Investment tiers">
          {["Basic", "Normal", "Vip"].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`inv-tab-btn ${activeTab === tab ? "is-active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="inv-list">
          {rankedProducts.length === 0 ? (
            <div className="inv-empty">No plans available in {activeTab}.</div>
          ) : (
            rankedProducts.map((product, index) => {
              const dailyEarnings =
                Number(
                  product.cycleType === "hour" ? product.hour : product.daily
                ) || 0;
              const totalGain = getCalculatedTotalGain(product);

              return (
                <motion.div
                  key={product._id || index}
                  className="inv-item-card"
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ delay: index * 0.08 }}
                >
                  <div className="inv-item-body">
                    <ProductCard
                      productData={{
                        img: product.imageUrl,
                        title: product.productName,
                        price: product.price,
                        dailyEarnings,
                        totalGain,
                        durationDays: product.cycleValue,
                        cycleType: product.cycleType,
                        Claim: product.claim,
                        isdailyClaim: product.isdailyClaim,
                        isServiceStopped: Boolean(product.isServiceStopped),
                      }}
                      onBuy={() => buyitem(product)}
                    />
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        <BottomBar activeTab={activeNav} onSelect={setActiveNav} />
      </div>
    </>
  );
};

export default Invest;
