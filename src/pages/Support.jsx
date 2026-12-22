import React, { useState, useEffect, useRef } from "react";
import { Headphones, MessageSquareText, Send } from "lucide-react";
import "./Support.css";
import { getSocialLinks } from "../api";

const Support = () => {
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const [usernameLink, setUsernameLink] = useState("");
  const [groupLink, setGroupLink] = useState("");

  useEffect(() => {
    const fetchLinks = async () => {
      try {
        const data = await getSocialLinks();
        if (data && data.length > 0) {
          setUsernameLink(data[0].telegramUsernameLink || "");
          setGroupLink(data[0].telegramGroupLink || "");
        }
      } catch (err) {
        console.error("Failed to fetch links:", err);
      }
    };
    fetchLinks();
  }, []);

  useEffect(() => {
    const close = (e) => {
      if (
        open &&
        btnRef.current &&
        menuRef.current &&
        !btnRef.current.contains(e.target) &&
        !menuRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div className="support-container">
      <div ref={menuRef} className={`support-menu ${open ? "show" : ""}`}>
        <div className="menu-header">Help Desk</div>

        <a
          href={usernameLink || "#"}
          target="_blank"
          rel="noreferrer"
          title="Chat with Support"
        >
          <MessageSquareText size={18} color="#3e4f40" />
          <span>Direct Support</span>
        </a>

        <a
          href={groupLink || "#"}
          target="_blank"
          rel="noreferrer"
          title="Join Telegram Group"
        >
          <Send size={18} color="#3e4f40" />
          <span>Telegram Channel</span>
        </a>
      </div>

      <button
        ref={btnRef}
        type="button"
        className="support-btn"
        onClick={() => setOpen(!open)}
        title="Support Options"
      >
        <span className="support-icon-badge">
          <Headphones size={18} />
        </span>
        <span className="support-label">Support</span>
      </button>
    </div>
  );
};

export default Support;
