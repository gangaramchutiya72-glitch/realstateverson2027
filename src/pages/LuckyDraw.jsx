import React, { useState, useRef, useEffect } from "react";
import { ArrowLeft, Sparkles, RotateCw } from "lucide-react";
import {
  checkLuckySpinValidation,
  createLuckySpin,
  fetchLuckySpinPrizes,
  getLuckySpinData,
  spinItem,
} from "../api";
import { useLocation, useNavigate } from "react-router-dom";

const mockWinnings = [];

const styles = {
  page: {
    minHeight: "100dvh",
    width: "100%",
    padding: "0.95rem 1rem 3rem",
    background:
      "linear-gradient(180deg, #f4f2ec 0%, #eceae1 55%, #e6ebe6 100%)",
    fontFamily: "'Inter', sans-serif",
    color: "#1f2421",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    boxSizing: "border-box",
    overflowX: "hidden",
  },
  shell: {
    width: "100%",
    maxWidth: "1020px",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    boxSizing: "border-box",
  },
  topbar: {
    backgroundColor: "#ffffff",
    border: "1.5px solid #b8c4b8",
    borderLeft: "5px solid #3e4f40",
    borderRadius: "16px",
    padding: "0.78rem 1.05rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    boxShadow: "0 6px 16px rgba(31, 36, 33, 0.05)",
  },
  topbarLeft: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    minWidth: 0,
  },
  backBtn: {
    width: "38px",
    height: "38px",
    borderRadius: "12px",
    border: "1.5px solid #b8c4b8",
    backgroundColor: "#faf9f5",
    color: "#1f2421",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  },
  eyebrow: {
    margin: 0,
    fontSize: "0.68rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.14em",
    color: "#3e4f40",
  },
  title: {
    margin: "2px 0 0",
    fontSize: "1.12rem",
    fontWeight: 700,
    color: "#1f2421",
  },
  countChip: {
    backgroundColor: "#e6ebe6",
    color: "#3e4f40",
    border: "1px solid #b8c4b8",
    borderRadius: "999px",
    padding: "0.32rem 0.78rem",
    fontSize: "0.76rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
  },
  stageGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
    gap: "1rem",
    alignItems: "stretch",
  },
  panel: {
    background: "linear-gradient(165deg, #ffffff 0%, #faf9f5 100%)",
    border: "1.5px solid #b8c4b8",
    borderTop: "4px solid #5c6f5e",
    borderRadius: "18px",
    padding: "1.15rem",
    boxShadow: "0 8px 20px rgba(31, 36, 33, 0.06)",
    display: "flex",
    flexDirection: "column",
    gap: "0.9rem",
    boxSizing: "border-box",
  },
  panelHead: {
    margin: 0,
    fontSize: "0.98rem",
    fontWeight: 700,
    color: "#1f2421",
    paddingBottom: "0.55rem",
    borderBottom: "1px solid #e6ebe6",
  },
  reelFrame: {
    width: "100%",
    maxWidth: "240px",
    height: "204px",
    margin: "0 auto",
    border: "2px solid #3e4f40",
    borderRadius: "16px",
    overflow: "hidden",
    backgroundColor: "#e6ebe6",
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  reelTile: {
    flexShrink: 0,
    width: "192px",
    height: "192px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "0.85rem",
    backgroundColor: "#ffffff",
    border: "1px solid #b8c4b8",
    borderRadius: "14px",
    margin: "6px 0",
    boxSizing: "border-box",
  },
  reelImg: {
    width: "84px",
    height: "84px",
    borderRadius: "12px",
    objectFit: "cover",
    marginBottom: "0.6rem",
    border: "1px solid #e6ebe6",
  },
  reelName: {
    margin: 0,
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "#1f2421",
    textAlign: "center",
  },
  reelVal: {
    margin: "4px 0 0",
    fontSize: "0.86rem",
    fontWeight: 800,
    color: "#3e4f40",
  },
  spinControls: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "0.85rem",
  },
  spinBtn: {
    width: "100%",
    padding: "0.92rem 1.15rem",
    border: "none",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #3e4f40 0%, #5c6f5e 100%)",
    color: "#ffffff",
    fontSize: "0.98rem",
    fontWeight: 700,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    boxShadow: "0 6px 14px rgba(62, 79, 64, 0.2)",
  },
  spinBtnDisabled: {
    opacity: 0.65,
    cursor: "not-allowed",
  },
  infoBox: {
    backgroundColor: "#ffffff",
    border: "1px solid #b8c4b8",
    borderRadius: "14px",
    padding: "0.85rem 0.95rem",
    fontSize: "0.83rem",
    color: "#535c56",
    lineHeight: 1.45,
  },
  rewardsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))",
    gap: "0.65rem",
  },
  rewardTile: {
    backgroundColor: "#ffffff",
    border: "1px solid #b8c4b8",
    borderRadius: "14px",
    padding: "0.7rem 0.55rem",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.35rem",
  },
  rewardImg: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "1.5px solid #e6ebe6",
  },
  rewardName: {
    margin: 0,
    fontSize: "0.76rem",
    fontWeight: 600,
    color: "#1f2421",
  },
  rewardVal: {
    margin: 0,
    fontSize: "0.78rem",
    fontWeight: 800,
    color: "#3e4f40",
  },
  historyList: {
    display: "flex",
    flexDirection: "column",
    gap: "0.6rem",
    maxHeight: "340px",
    overflowY: "auto",
    paddingRight: "2px",
  },
  historyRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    backgroundColor: "#ffffff",
    border: "1px solid #b8c4b8",
    borderRadius: "14px",
    padding: "0.72rem 0.9rem",
  },
  historyLeft: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    minWidth: 0,
  },
  historyImg: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    objectFit: "cover",
    border: "1px solid #e6ebe6",
    flexShrink: 0,
  },
  historyTitle: {
    margin: 0,
    fontSize: "0.9rem",
    fontWeight: 700,
    color: "#1f2421",
  },
  historyDate: {
    margin: "2px 0 0",
    fontSize: "0.74rem",
    color: "#535c56",
  },
  historyVal: {
    fontSize: "0.9rem",
    fontWeight: 800,
    color: "#3e4f40",
    whiteSpace: "nowrap",
  },
  emptyState: {
    textAlign: "center",
    padding: "1.5rem 1rem",
    color: "#535c56",
    fontSize: "0.86rem",
    backgroundColor: "#ffffff",
    border: "1px dashed #b8c4b8",
    borderRadius: "14px",
  },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(31, 36, 33, 0.55)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
    padding: "1rem",
  },
  modalCard: {
    background: "linear-gradient(165deg, #ffffff 0%, #faf9f5 100%)",
    border: "1.5px solid #b8c4b8",
    borderTop: "5px solid #3e4f40",
    padding: "1.6rem 1.4rem",
    borderRadius: "20px",
    textAlign: "center",
    maxWidth: "340px",
    width: "100%",
    boxShadow: "0 16px 36px rgba(31, 36, 33, 0.22)",
  },
  modalIconWrap: {
    width: "46px",
    height: "46px",
    borderRadius: "14px",
    backgroundColor: "#e6ebe6",
    color: "#3e4f40",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "0.65rem",
  },
  modalImg: {
    width: "84px",
    height: "84px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "2px solid #b8c4b8",
    margin: "0.5rem auto 0.75rem",
    display: "block",
  },
  modalBtn: {
    marginTop: "1rem",
    width: "100%",
    padding: "0.78rem 1.5rem",
    background: "linear-gradient(135deg, #3e4f40 0%, #5c6f5e 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    fontWeight: 700,
    fontSize: "0.94rem",
    cursor: "pointer",
  },
};

const Reel = ({ prizes, isSpinning, finalValue }) => {
  const [position, setPosition] = useState(0);
  const animationFrameRef = useRef(null);
  const startTimeRef = useRef(null);
  const itemHeight = 204; // 192px card + 12px vertical margin

  useEffect(() => {
    if (!prizes?.length) return;

    if (isSpinning) {
      const duration = 4000;
      const totalRotations = prizes.length * 5;
      const targetPosition = (totalRotations + finalValue) * itemHeight;

      startTimeRef.current = performance.now();

      const animateReel = (currentTime) => {
        const elapsedTime = currentTime - startTimeRef.current;
        const progress = Math.min(elapsedTime / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        setPosition(-(easedProgress * targetPosition));

        if (progress < 1) {
          animationFrameRef.current = requestAnimationFrame(animateReel);
        }
      };

      animationFrameRef.current = requestAnimationFrame(animateReel);
    } else {
      setPosition(-finalValue * itemHeight);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isSpinning, finalValue, prizes, itemHeight]);

  if (!prizes?.length) {
    return (
      <span style={{ fontSize: "0.84rem", fontWeight: 600, color: "#3e4f40" }}>
        Loading prizes...
      </span>
    );
  }

  const extendedPrizes = [
    ...prizes,
    ...prizes,
    ...prizes,
    ...prizes,
    ...prizes,
    ...prizes,
  ];

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `translateY(${position}px)`,
        }}
      >
        {extendedPrizes.map((prize, index) => (
          <div key={index} style={styles.reelTile}>
            <img src={prize.image} alt={prize.name} style={styles.reelImg} />
            <h2 style={styles.reelName}>{prize.name}</h2>
            <h3 style={styles.reelVal}>{prize.value}</h3>
          </div>
        ))}
      </div>
    </div>
  );
};

const PrizeModal = ({ prize, onClose }) => (
  <div style={styles.modalBackdrop}>
    <div style={styles.modalCard}>
      <div style={styles.modalIconWrap}>
        <Sparkles size={22} />
      </div>
      <h3 style={{ margin: 0, fontSize: "1.35rem", fontWeight: 800, color: "#3e4f40" }}>
        Congratulations
      </h3>
      <p style={{ margin: "0.25rem 0 0", fontSize: "0.85rem", color: "#535c56" }}>
        You have won:
      </p>
      <img src={prize.image} alt={prize.name} style={styles.modalImg} />
      <h2 style={{ margin: 0, fontWeight: 700, fontSize: "1.05rem", color: "#1f2421" }}>
        {prize.name}
      </h2>
      <p style={{ margin: "0.3rem 0 0", color: "#3e4f40", fontWeight: 800 }}>
        {prize.value}
      </p>
      <button type="button" onClick={onClose} style={styles.modalBtn}>
        OK
      </button>
    </div>
  </div>
);

const LuckyDraw = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = location.state || {};
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(0);
  const [winnings, setWinnings] = useState(mockWinnings);
  const [IsLuckyAllow, setIsLuckyAllow] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [prizes, setPrizes] = useState([]);
  const [winningPrizeDetails, setWinningPrizeDetails] = useState(null);

  const fetchData = async () => {
    try {
      const data2 = await getLuckySpinData(userId);
      if (data2?.success) {
        setWinnings(data2.luckySpin?.History || []);
      }
      const data = await fetchLuckySpinPrizes();
      setPrizes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error checking LuckySpin:", err);
      alert(err?.message || "Something went wrong while checking spin");
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkSpinLimit = async () => {
    const data2 = await checkLuckySpinValidation(userId);
    if (data2?.canSpin) {
      setIsLuckyAllow(data2);
      return true;
    }
    alert(`Daily Spin Limit ${data2?.SpinLimit ?? ""} has been reached!`);
    return false;
  };

  const startSpin = async () => {
    if (isSpinning || !prizes.length) return;
    setIsSpinning(true);

    try {
      const res = await spinItem();
      const selectedItem = await res.json();
      const newResult = prizes.findIndex(
        (p) => p.name === selectedItem.itemName
      );

      if (newResult === -1) {
        console.error("Prize not found");
        setIsSpinning(false);
        return;
      }

      setResult(newResult);

      try {
        const status = await checkSpinLimit();
        if (status) {
          const res2 = await createLuckySpin(
            userId,
            prizes[newResult].value,
            prizes[newResult]
          );
          if (res2?.success) {
            setWinnings(res2?.luckySpin?.History || []);
          }
        } else {
          setIsSpinning(false);
          return;
        }
      } catch (e) {
        alert(e?.message || "Something went wrong");
        console.error("LuckySpin error:", e);
        setIsSpinning(false);
        return;
      }

      setIsLuckyAllow(false);
      setIsSpinning(false);
      setWinningPrizeDetails(prizes[newResult]);
      setShowModal(true);
    } catch (err) {
      console.error(err);
      setIsSpinning(false);
    }
  };

  return (
    <div id="lucky-draw-screen" style={styles.page}>
      <div style={styles.shell}>
        <header style={styles.topbar}>
          <div style={styles.topbarLeft}>
            <button
              type="button"
              style={styles.backBtn}
              onClick={() => navigate(-1)}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <p style={styles.eyebrow}>Rewards Desk</p>
              <h1 style={styles.title}>Lucky Draw</h1>
            </div>
          </div>
          <span style={styles.countChip}>{winnings.length} Wins</span>
        </header>

        <div style={styles.stageGrid}>
          <section style={styles.panel} aria-label="Slot reel">
            <h2 style={styles.panelHead}>Spin Reel</h2>
            <div style={styles.reelFrame}>
              <Reel prizes={prizes} isSpinning={isSpinning} finalValue={result} />
            </div>
          </section>

          <section style={{ ...styles.panel, ...styles.spinControls }} aria-label="Spin controls">
            <h2 style={styles.panelHead}>Draw Controls</h2>
            <div style={styles.infoBox}>
              Spin once to claim your eligible reward. Daily limits are verified
              automatically before recording your win.
            </div>
            <button
              type="button"
              onClick={startSpin}
              disabled={!IsLuckyAllow && isSpinning}
              style={{
                ...styles.spinBtn,
                ...(!IsLuckyAllow && isSpinning ? styles.spinBtnDisabled : {}),
              }}
            >
              <RotateCw size={18} />
              <span>{isSpinning ? "Spinning..." : "Start Spin"}</span>
            </button>
          </section>
        </div>

        <section style={styles.panel} aria-label="Rewards pool">
          <h2 style={styles.panelHead}>Rewards Pool</h2>
          <div style={styles.rewardsGrid}>
            {prizes.map((p, i) => (
              <div key={i} style={styles.rewardTile}>
                <img src={p.image} alt={p.name} style={styles.rewardImg} />
                <p style={styles.rewardName}>{p.name}</p>
                <p style={styles.rewardVal}>{p.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={styles.panel} aria-label="My winning record">
          <h2 style={styles.panelHead}>My Winning Record</h2>
          <div style={styles.historyList}>
            {winnings.length === 0 ? (
              <div style={styles.emptyState}>No wins recorded yet.</div>
            ) : (
              winnings.map((win) => (
                <div key={win.today} style={styles.historyRow}>
                  <div style={styles.historyLeft}>
                    <img
                      src={win.data.image}
                      alt={win.data.name || "win"}
                      style={styles.historyImg}
                    />
                    <div>
                      <p style={styles.historyTitle}>{win.data.name}</p>
                      <p style={styles.historyDate}>
                        {(() => {
                          const d = new Date(win.today);
                          return `${d.getDate().toString().padStart(2, "0")}/${(
                            d.getMonth() + 1
                          )
                            .toString()
                            .padStart(2, "0")}/${d.getFullYear()} ${d.toLocaleTimeString(
                            "en-IN",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            }
                          )}`;
                        })()}
                      </p>
                    </div>
                  </div>
                  <span style={styles.historyVal}>{win.data.value}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {showModal && winningPrizeDetails && (
        <PrizeModal
          prize={winningPrizeDetails}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default LuckyDraw;
