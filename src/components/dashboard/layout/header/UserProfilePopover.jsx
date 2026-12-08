import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Popover } from "antd";
import { toast } from "react-toastify";

import {
    UserRound,
    Settings,
    LogOut,
    ChevronDown,
    HeartHandshake,
    FileText,
    Check,
    Monitor,
} from "lucide-react";

import LogoutConfirm from "./LogoutConfirm";
import { getProfileImageUrl } from "../../../../utils/tools";

const UserProfilePopover = ({
    profile,
    activeScreen,
    setActiveScreen,
}) => {
    const [open, setOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [switchScreenOpen, setSwitchScreenOpen] = useState(false);

    const navigate = useNavigate();

    const handleNavigate = (path) => {
        setOpen(false);
        navigate(path);
    };

    // Screen selection
    const handleScreenChange = (screen) => {
        if (activeScreen === screen) {
            setSwitchScreenOpen(false);
            setOpen(false);
            return;
        }

        setActiveScreen(screen);
        setSwitchScreenOpen(false);
        setOpen(false);

        navigate("/");
        toast.success(
            `Switched to ${screen === "benefits" ? "Benefits" : "Posting"} screen`
        );
    };

    const handleLogout = () => {
        sessionStorage.removeItem("accessToken");

        setLogoutOpen(false);
        setOpen(false);

        toast.success("Logged out successfully");

        navigate("/login", { replace: true });
    };

    const profileMenu = (
        <div className="profile-popover">

            {/* User information */}
            <div className="profile-popover-header">

                <img
                    src={getProfileImageUrl(profile?.profileImage)}
                    alt={profile?.fullName || "Admin"}
                    className="avatar"
                />

                <div>
                    <div className="profile-menu-name">
                        {profile?.fullName}
                    </div>

                    <div className="profile-menu-role">
                        {profile?.role}
                    </div>
                </div>

            </div>

            <div className="profile-menu-divider" />

            {/* Switch Automation expandable menu */}
            <button
                type="button"
                className="profile-menu-item switch-screen-trigger"
                onClick={() =>
                    setSwitchScreenOpen((previous) => !previous)
                }
                aria-expanded={switchScreenOpen}
            >
                <Monitor size={17} />

                <span>Switch Automation</span>

                <ChevronDown
                    size={16}
                    className={`switch-screen-arrow ${switchScreenOpen ? "expanded" : ""
                        }`}
                />
            </button>

            {/* Expandable screen options */}
            {switchScreenOpen && (
                <div className="switch-screen-options">

                    <button
                        type="button"
                        className={`profile-menu-item switch-screen-option ${activeScreen === "benefits"
                                ? "selected"
                                : ""
                            }`}
                        onClick={() => handleScreenChange("benefits")}
                    >
                        <HeartHandshake size={15} />

                        <span>Benefits</span>

                        {activeScreen === "benefits" && (
                            <Check size={16} className="switch-selected-check" />
                        )}
                    </button>

                    <button
                        type="button"
                        className={`profile-menu-item switch-screen-option ${activeScreen === "posting"
                                ? "selected"
                                : ""
                            }`}
                        onClick={() => handleScreenChange("posting")}
                    >
                        <FileText size={15} />

                        <span>Posting</span>

                        {activeScreen === "posting" && (
                            <Check size={16} className="switch-selected-check" />
                        )}
                    </button>

                </div>
            )}

            <div className="profile-menu-divider" />

            {/* My Profile */}
            <button
                type="button"
                className="profile-menu-item"
                onClick={() => handleNavigate("/profile")}
            >
                <UserRound size={17} />
                <span>My Profile</span>
            </button>

            {/* Settings */}
            <button
                type="button"
                className="profile-menu-item"
                onClick={() => handleNavigate("/settings")}
            >
                <Settings size={17} />
                <span>Settings</span>
            </button>

            <div className="profile-menu-divider" />

            {/* Logout */}
            <button
                type="button"
                className="profile-menu-item logout-menu-item"
                onClick={() => {
                    setOpen(false);
                    setLogoutOpen(true);
                }}
            >
                <LogOut size={17} />
                <span>Logout</span>
            </button>

        </div>
    );

    return (
        <>
            <Popover
                content={profileMenu}
                trigger="click"
                placement="bottomRight"
                arrow={false}
                open={open}
                onOpenChange={setOpen}
            >
                <button
                    type="button"
                    className="user-profile"
                    aria-label="Open user profile menu"
                    aria-expanded={open}
                >

                    {profile?.profileImage ? (
                        <img
                            src={getProfileImageUrl(profile.profileImage)}
                            alt={profile.fullName || "User profile"}
                            className="avatar"
                        />
                    ) : (
                        <div className="avatar profile-avatar-fallback">
                            <UserRound size={20} />
                        </div>
                    )}

                    <div className="user-info">
                        <span className="user-name">
                            {profile?.fullName || "Admin"}
                        </span>

                        <span className="user-role">
                            {profile?.role || "Administrator"}
                        </span>
                    </div>

                    <ChevronDown
                        size={16}
                        className={`dropdown-arrow ${open ? "rotated" : ""
                            }`}
                    />

                </button>
            </Popover>

            <LogoutConfirm
                open={logoutOpen}
                onCancel={() => setLogoutOpen(false)}
                onConfirm={handleLogout}
            />
        </>
    );
};

export default UserProfilePopover;