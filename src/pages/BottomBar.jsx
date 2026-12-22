import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Home, DollarSign, Users, User } from "lucide-react";

const BOTTOM_BAR_STYLES = `
  .bb-nav {
    background-color: #ffffff;
    padding: 0.45rem 0.65rem;
    display: flex;
    justify-content: space-around;
    align-items: center;
    border-top: 1.5px solid #b8c4b8;
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    z-index: 1000;
    box-sizing: border-box;
    font-family: 'Inter', 'Instrument Sans', sans-serif;
  }

  .bb-item {
    background: transparent;
    border: none;
    color: #535c56;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
    font-size: 0.72rem;
    font-weight: 600;
    padding: 0.38rem 0.8rem;
    border-radius: 12px;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  .bb-item svg {
    color: #535c56;
    stroke: currentColor;
  }

  .bb-item.is-active {
    color: #3e4f40;
    background-color: #e6ebe6;
  }

  .bb-item.is-active svg {
    color: #3e4f40;
  }
`;

const DEFAULT_TABS = [
  { name: "Home", label: "Home", icon: Home, path: "/home" },
  { name: "invest", label: "invest", icon: DollarSign, path: "/invest" },
  { name: "Teams", label: "Teams", icon: Users, path: "/teams" },
  { name: "Profile", label: "Profile", icon: User, path: "/account" },
];

const BottomBar = ({ activeTab, onSelect, tabs = DEFAULT_TABS }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const resolveActive = (tab) => {
    if (activeTab) return activeTab === tab.name;
    return location.pathname.toLowerCase() === tab.path.toLowerCase();
  };

  const handleClick = (tab) => {
    if (typeof onSelect === "function") {
      onSelect(tab.name);
    }
    navigate(tab.path);
  };

  return (
    <>
      <style>{BOTTOM_BAR_STYLES}</style>
      <nav className="bb-nav" aria-label="Bottom navigation">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = resolveActive(tab);
          return (
            <button
              key={tab.name}
              type="button"
              className={`bb-item ${isActive ? "is-active" : ""}`}
              onClick={() => handleClick(tab)}
            >
              <IconComponent size={20} />
              <span>{tab.label || tab.name}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};

export default BottomBar;
