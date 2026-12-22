
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";

import "./Orders.css";
import CryptoJS from "crypto-js";
import Cookies from "js-cookie";
import { getUserInfo, SECRET_KEY, sendClaim } from "../api";
import pako from "pako";

export default function Orders() {
  const isApiLocked = useRef(false);
  const [filter, setFilter] = useState("all");
  const [orders, setOrders] = useState([]);
  const [modalOrder, setModalOrder] = useState(null);
  const [UserData, setUserData] = useState(null);
  const [claimStatus, setClaimStatus] = useState(null);
  const [, setTimer] = useState(0);
  const navigate = useNavigate();

  const fetchUser = async () => {
    const encryptedUser = Cookies.get("2ndtredingWebUser");
    if (!encryptedUser) return navigate("/login");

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
    const Data = await JSON.parse(decompressed);
    setUserData(Data);

    if (!Data?._id) return navigate("/login");

    try {
      const res = await getUserInfo(Data._id);
      const userPurchases = (res?.data?.users?.purchases || [])
        .slice()
        .reverse();
      setOrders(userPurchases);
    } catch (err) {
      console.error("Failed to fetch user info:", err);
    }
  };

  useEffect(() => {
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setTimer((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((o) => o.cycleType?.toLowerCase() === filter);

  const renderTimeLeft = (order, i) => {
    const now = Date.now();
    const msPerDay = 24 * 60 * 60 * 1000;
    const startTime =
      new Date(order.createdAt).getTime() +
      i * (order.cycleType === "day" ? msPerDay : 0);
    let leftTime = 0;

    if (order.cycleType === "hour") {
      leftTime =
        new Date(order.createdAt).getTime() + (i + 1) * 60 * 60 * 1000 - now;
      if (leftTime <= 0) return "Time Slot Completed";
    } else {
      const endTime = startTime + msPerDay;
      if (now >= endTime) return "Time Slot Completed";
      if (now >= startTime && now < endTime) leftTime = endTime - now;
      else if (now < startTime)
        return `${Math.ceil((startTime - now) / msPerDay)} day(s) left`;
    }

    const totalSeconds = Math.floor(leftTime / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const handleClaim = async (
    purchaseId,
    cycleIndex,
    claimAmount,
    isCycleComplete
  ) => {
    if (isApiLocked.current) return;

    isApiLocked.current = true;
    if (!UserData?._id) return;
    try {
      const res = await sendClaim(
        UserData._id,
        purchaseId,
        cycleIndex,
        claimAmount,
        isCycleComplete
      );

      if (res.data.success) {
        setClaimStatus({
          type: "success",
          message: `Claimed ₹${
            cycleIndex === -1 ? res.data.claimAmount : claimAmount
          } successfully!`,
        });

        setOrders((prevOrders) =>
          prevOrders.map((p) => {
            if (p.purchaseId === purchaseId) {
              const newClaimed = [...(p.claimedCycles || []), cycleIndex];
              return { ...p, claimedCycles: newClaimed };
            }
            return p;
          })
        );

        setModalOrder((prev) => {
          if (prev && prev.purchaseId === purchaseId) {
            const newClaimed = [...(prev.claimedCycles || []), cycleIndex];
            return { ...prev, claimedCycles: newClaimed };
          }
          return prev;
        });
        fetchUser();
      } else {
        setClaimStatus({
          type: "fail",
          message: res.data.message || "Claim failed!",
        });
      }

      setTimeout(() => setClaimStatus(null), 2000);
    } catch (err) {
      console.error(err);
      setClaimStatus({ type: "fail", message: "Claim failed!" });
      setTimeout(() => setClaimStatus(null), 2000);
    } finally {
      setTimeout(() => {
        isApiLocked.current = false;
      }, 2000);
    }
  };

  return (
    <div id="orders-screen" className="ord-page">
      <div className="ord-shell">
        <header className="ord-header">
          <div className="ord-header-left">
            <button
              type="button"
              className="ord-back-btn"
              onClick={() => navigate(-1)}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <p className="ord-eyebrow">Orders Desk</p>
              <h1 className="ord-title">My Order</h1>
            </div>
          </div>
          <span className="ord-count-chip">{filteredOrders.length} Orders</span>
        </header>

        <div className="ord-tabs" role="tablist" aria-label="Order filter">
          {["all", "day", "hour"].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`ord-tab-btn ${filter === tab ? "is-active" : ""}`}
              onClick={() => setFilter(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="ord-list">
          {filteredOrders.length === 0 ? (
            <p className="ord-empty">No orders found.</p>
          ) : (
            filteredOrders.map((order, index) => {
              const totalCycles = Number(order.cycleValue);
              const elapsed =
                order.cycleType === "hour"
                  ? Math.floor(
                      (Date.now() - new Date(order.createdAt)) / (1000 * 60 * 60)
                    )
                  : Math.floor(
                      (Date.now() - new Date(order.createdAt)) /
                        (1000 * 60 * 60 * 24)
                    );
              const claimableCount = Math.min(elapsed, totalCycles);
              const claimaCount = (order.claimedCycles || []).length;
              const isExpired = claimableCount === totalCycles;
              const canClaimComplete =
                order.claim === "waiting" && claimableCount === totalCycles;

              return (
                <motion.div
                  key={order.purchaseId || index}
                  className="ord-card"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.3) }}
                >
                  <h2 className="ord-product-name">{order.productName}</h2>

                  <div className="ord-actions-row">
                    <span
                      className={`ord-badge ${
                        isExpired ? "ord-badge--expired" : "ord-badge--active"
                      }`}
                    >
                      {isExpired ? "Expired" : "Active"}
                    </span>

                    {claimaCount !== totalCycles && (
                      <button
                        type="button"
                        className="ord-btn"
                        onClick={() => setModalOrder(order)}
                        disabled={claimaCount === totalCycles}
                      >
                        Records Info ({claimableCount}/{totalCycles})
                      </button>
                    )}

                    <button
                      type="button"
                      className={`ord-btn ${canClaimComplete ? "ord-btn--claim" : ""}`}
                      disabled={
                        (order.claim === "claimed" &&
                          claimableCount === totalCycles) ||
                        order.exp ||
                        !canClaimComplete
                      }
                      onClick={() => handleClaim(order.purchaseId, -1, 0, true)}
                    >
                      {order.claim === "claimed" ? (
                        "Claimed"
                      ) : canClaimComplete ? (
                        <>
                          Claim ₹
                          {(
                            order.cycleValue *
                            order.dailyIncome *
                            order.quantity
                          ).toFixed(2)}{" "}
                          ({claimableCount}/{totalCycles})
                        </>
                      ) : (
                        <>
                          Locked ₹
                          {(
                            order.cycleValue *
                            order.dailyIncome *
                            order.quantity
                          ).toFixed(2)}{" "}
                          ({claimableCount}/{totalCycles})
                        </>
                      )}
                    </button>
                  </div>

                  <div className="ord-body">
                    <div className="ord-row">
                      <span className="ord-label">Buy Share</span>
                      <span className="ord-value">{order.quantity}</span>
                    </div>
                    <div className="ord-row">
                      <span className="ord-label">Cycle</span>
                      <span className="ord-value">
                        {order.cycleValue} {order.cycleType}
                      </span>
                    </div>
                    <div className="ord-row">
                      <span className="ord-label">
                        {order.cycleType === "hour"
                          ? "Hourly Income"
                          : "Daily Income"}
                      </span>
                      <span className="ord-value">₹{order.dailyIncome}</span>
                    </div>
                    <div className="ord-row">
                      <span className="ord-label">Item Price</span>
                      <span className="ord-value">
                        ₹{(order.TotalAmount / order.quantity).toFixed(2)}
                      </span>
                    </div>
                    <div className="ord-row">
                      <span className="ord-label">Total Amount</span>
                      <span className="ord-value">₹{order.TotalAmount}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {claimStatus && (
        <motion.div
          className={`ord-toast ord-toast--${claimStatus.type}`}
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
        >
          {claimStatus.message}
        </motion.div>
      )}

      {modalOrder && (
        <div className="ord-modal-overlay" onClick={() => setModalOrder(null)}>
          <motion.div
            className="ord-modal"
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="ord-modal-title">
              {modalOrder.productName} - Claim List
            </h3>

            <ul className="ord-claim-list">
              {Array.from({ length: Number(modalOrder.cycleValue) }).map(
                (_, i) => {
                  const incomePerCycle =
                    modalOrder.dailyIncome * modalOrder.quantity;
                  const timeLeftText = renderTimeLeft(modalOrder, i);
                  const isCompleted = timeLeftText === "Time Slot Completed";
                  const isClaimed = (modalOrder.claimedCycles || []).includes(i);

                  return (
                    <li
                      key={i}
                      className={`ord-claim-item ${
                        isCompleted && !isClaimed ? "is-available" : "is-locked"
                      }`}
                    >
                      <span>
                        {modalOrder.cycleType === "hour"
                          ? `Hour ${i + 1}`
                          : `Day ${i + 1}`}
                      </span>
                      <span>
                        ₹{incomePerCycle.toFixed(2)} -{" "}
                        {isCompleted && isClaimed
                          ? "Completed"
                          : timeLeftText}
                      </span>
                    </li>
                  );
                }
              )}
            </ul>

            <button
              type="button"
              className="ord-close-btn"
              onClick={() => setModalOrder(null)}
              aria-label="Close modal"
            >
              <X size={17} />
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}