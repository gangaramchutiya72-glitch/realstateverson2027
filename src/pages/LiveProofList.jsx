import React, { useState, useEffect, useRef } from "react";
import { ArrowUpRight, UserCheck } from "lucide-react";

const PROOF_NAMES = [
  "Aarav M.", "Meera K.", "Siddharth R.", "Nandini S.", "Kabir V.", "Tanvi P.", "Rohan D.", "Ishita G.",
  "Pranav T.", "Kritika B.", "Devansh N.", "Sanya L.", "Yuvraj C.", "Pallavi J.", "Raghav H.", "Aditi W.",
  "Keshav Z.", "Ritika O.", "Arnav Q.", "Bhavna Y.", "Tarun K.", "Shruti M.", "Abhinav R.", "Monika S.",
  "Dhruv P.", "Charu D.", "Varun G.", "Juhi T.", "Saurabh B.", "Aanchal N.", "Nitin L.", "Swati C.",
  "Mayank J.", "komal H.", "Pratik W.", "Sneha V.", "Chirag K.", "Rachna M.", "Lokesh R.", "Diya S.",
  "Amol P.", "Nidhi D.", "Gautam G.", "Payal T.", "Hemant B.", "Ananya N.", "Sumit L.", "Farah C.",
  "Vivek J.", "Trisha H.",
];

const AMOUNT_BUCKETS = [
  [620, 1480],
  [1850, 3490],
  [4120, 7650],
  [8400, 14950],
  [15200, 19840],
];

const buildTimeLabel = (index, now) => {
  const mode = index % 4;

  if (mode === 0) {
    const mins = 3 + ((index * 7) % 54);
    return `${mins}m ago`;
  }

  if (mode === 1) {
    const hrs = 1 + ((index * 3) % 9);
    const mins = (index * 11) % 60;
    return `${hrs}h ${String(mins).padStart(2, "0")}m ago`;
  }

  if (mode === 2) {
    const clone = new Date(now.getTime() - (index * 19 + 12) * 60000);
    const hh = String(clone.getHours()).padStart(2, "0");
    const mm = String(clone.getMinutes()).padStart(2, "0");
    return `Today · ${hh}:${mm}`;
  }

  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const offsetMins = (index * 23) % 480;
  yesterday.setMinutes(yesterday.getMinutes() - offsetMins);
  const hour12 = yesterday.getHours() % 12 || 12;
  const minStr = String(yesterday.getMinutes()).padStart(2, "0");
  const period = yesterday.getHours() >= 12 ? "PM" : "AM";
  return `Yesterday · ${hour12}:${minStr} ${period}`;
};

const buildAmount = (index) => {
  const [min, max] = AMOUNT_BUCKETS[index % AMOUNT_BUCKETS.length];
  const raw = min + ((index * 973 + 137) % (max - min + 1));
  return raw.toLocaleString("en-IN");
};

const LiveProofList = () => {
  const [proofs, setProofs] = useState([]);
  const listRef = useRef(null);

  useEffect(() => {
    const now = new Date();
    const names = [...PROOF_NAMES].sort(() => Math.random() - 0.5);
    const seedShift = Math.floor(Math.random() * 17);

    const generated = names.map((name, idx) => {
      const shiftedIdx = idx + seedShift;
      return {
        id: `${name}-${idx}`,
        name,
        amount: buildAmount(shiftedIdx),
        time: buildTimeLabel(shiftedIdx, now),
        channel: idx % 3 === 0 ? "UPI Settled" : idx % 3 === 1 ? "IMPS Paid" : "Bank Payout",
      };
    });

    setProofs(generated);
  }, []);

  useEffect(() => {
    const listContainer = listRef.current;
    if (!listContainer) return;

    let scrollPosition = 0;
    const scrollInterval = setInterval(() => {
      if (listContainer.scrollHeight <= listContainer.clientHeight) {
        clearInterval(scrollInterval);
        return;
      }

      scrollPosition += 1;
      if (scrollPosition >= listContainer.scrollHeight - listContainer.clientHeight - 1) {
        listContainer.scrollTo({ top: 0, behavior: "smooth" });
        scrollPosition = 0;
      } else {
        listContainer.scrollTop = scrollPosition;
      }
    }, 55);

    const pause = () => clearInterval(scrollInterval);
    listContainer.addEventListener("mouseenter", pause);

    return () => {
      clearInterval(scrollInterval);
      listContainer.removeEventListener("mouseenter", pause);
    };
  }, [proofs.length]);

  return (
    <div className="live-list-wrapper">
      <div className="live-header">
        <ArrowUpRight size={18} color="#3e4f40" />
        <span>Recent Payout Feed</span>
      </div>

      <div ref={listRef} className="live-scroll-container">
        {proofs.map((proof) => (
          <div key={proof.id} className="live-item">
            <div className="live-item-top">
              <div className="live-item-details">
                <span className="live-avatar">
                  <UserCheck size={16} color="#3e4f40" />
                </span>
                <div>
                  <div className="live-name">{proof.name}</div>
                  <div className="live-time">
                    {proof.time} · {proof.channel}
                  </div>
                </div>
              </div>
              <div className="live-amount">₹{proof.amount}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="live-pause-text">Hover over the feed to pause.</p>
    </div>
  );
};

const LiveProof = () => {
  const styles = `
    .live-list-wrapper {
      background: linear-gradient(165deg, #ffffff 0%, #faf9f5 100%);
      border-radius: 18px;
      border: 1.5px solid #b8c4b8;
      border-top: 4px solid #5c6f5e;
      box-shadow: 0 8px 20px rgba(31, 36, 33, 0.08);
      padding: 1.15rem;
      width: 100%;
      font-family: 'Inter', sans-serif;
    }

    .live-header {
      font-size: 1rem;
      font-weight: 700;
      color: #1f2421;
      margin-bottom: 0.85rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      border-bottom: 1px solid #e6ebe6;
      padding-bottom: 0.6rem;
    }

    .live-scroll-container {
      max-height: 15rem;
      overflow: hidden;
      padding-right: 0.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      scroll-behavior: smooth;
    }

    .live-item {
      background-color: #f4f2ec;
      padding: 0.65rem 0.8rem;
      border-radius: 12px;
      border: 1px solid #dfe5df;
      transition: background-color 0.15s ease;
    }
    .live-item:hover {
      background-color: #e6ebe6;
    }

    .live-item-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .live-item-details {
      display: flex;
      align-items: center;
      gap: 0.65rem;
    }

    .live-avatar {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      background-color: #ffffff;
      border: 1px solid #b8c4b8;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .live-name {
      font-size: 0.9rem;
      font-weight: 700;
      color: #1f2421;
    }

    .live-time {
      font-size: 0.73rem;
      color: #535c56;
    }

    .live-amount {
      font-size: 0.84rem;
      font-weight: 700;
      color: #3e4f40;
      background-color: #e6ebe6;
      padding: 0.28rem 0.55rem;
      border-radius: 8px;
      white-space: nowrap;
    }

    .live-pause-text {
      font-size: 0.73rem;
      text-align: center;
      color: #535c56;
      margin: 0.65rem 0 0;
    }
  `;

  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <LiveProofList />
    </div>
  );
};

export default LiveProof;
