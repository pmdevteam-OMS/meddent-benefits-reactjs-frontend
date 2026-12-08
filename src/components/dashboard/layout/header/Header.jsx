import { useEffect, useState } from "react";
import {
  HeartHandshake,
  Calendar,
  FileText,
} from "lucide-react";

import NotificationPopover from "./NotificationPopover";
import UserProfilePopover from "./UserProfilePopover";

const Header = ({
  profile,
  activeScreen,
  setActiveScreen,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const isBenefitsScreen = activeScreen === "benefits";

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedDate = currentTime.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="dashboard-header">
      <div className="header-brand">
        <div className="brand-icon">
          {/* <HeartHandshake size={22} /> */}
          {isBenefitsScreen ? (
            <HeartHandshake size={22} />
          ) : (
            <FileText size={22} />
          )}
        </div>

        <div>
          <h1 className="brand-title">
            {/* MEDDENT BENEFITS ACCELERATOR (POC) */}
            {isBenefitsScreen
              ? "MEDDENT BENEFITS ACCELERATOR (POC)"
              : "MEDDENT POSTING ACCELERATOR (POC)"}
          </h1>
        </div>
      </div>

      <div className="header-actions">
        <div className="info-chip">
          <Calendar size={14} className="chip-icon" />
          <span>{formattedDate}</span>
        </div>

        {/* Notification Component */}
        <NotificationPopover />

        {/* User Profile */}
        <UserProfilePopover
          profile={profile}
          activeScreen={activeScreen}
          setActiveScreen={setActiveScreen}
        />

      </div>
    </header>
  );
};

export default Header;