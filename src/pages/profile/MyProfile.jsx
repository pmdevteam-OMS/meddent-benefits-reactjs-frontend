// MyProfile.jsx
import {
    UserRound,
    Mail,
    ShieldCheck,
    Building2,
    BriefcaseBusiness,
    CircleCheck,
    ArrowLeft,
} from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { getProfileImageUrl } from "../../utils/tools";

const MyProfile = () => {

    const navigate = useNavigate();
    const { profile = {} } = useOutletContext() || {};

    return (
        <section className="account-page profile-page">
            <header className="account-page-header">
                <div className="account-header-left">
                    <button
                        type="button"
                        className="account-back-btn"
                        onClick={() => navigate("/")}
                        aria-label="Go back"
                        title="Go back"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div>
                        <span className="account-eyebrow">
                            ACCOUNT MANAGEMENT
                        </span>
                        <h2>My Profile</h2>
                    </div>
                </div>

                <div className="profile-active-badge">
                    <CircleCheck size={15} />
                    Active Account
                </div>
            </header>

            <div className="profile-layout">
                <article className="profile-summary-card">
                    <div className="profile-cover">
                        {profile?.profileImage ? (
                            <img
                                src={getProfileImageUrl(profile.profileImage)}
                                alt={profile.fullName || "User profile"}
                                className="profile-avatar"
                            />
                        ) : (
                            <div className="profile-avatar profile-avatar-fallback">
                                <UserRound size={36} strokeWidth={1.7} />
                            </div>
                        )}
                    </div>

                    <div className="profile-summary-content">
                        <h3>{profile.fullName}</h3>
                        <p className="account-role">
                            {profile.role}
                        </p>

                        <span className="profile-role-badge">
                            <ShieldCheck size={14} />
                            {profile.department || "Administration"}
                        </span>

                        <div className="profile-summary-divider" />

                        <div className="profile-summary-item">
                            <span>Account status</span>
                            <strong className="profile-status">
                                <span className="status-dot" />
                                Active
                            </strong>
                        </div>

                        <div className="profile-summary-item">
                            <span>Department</span>
                            <strong>{profile.department}</strong>
                        </div>
                    </div>
                </article>

                <article className="profile-information-card">
                    <div className="profile-card-heading">
                        <div className="profile-heading-icon">
                            <UserRound size={19} />
                        </div>

                        <div>
                            <h3>Personal Information</h3>
                            <p>Your registered account information</p>
                        </div>
                    </div>

                    <div className="profile-information-grid">
                        <div className="profile-info-item">
                            <span className="profile-info-icon">
                                <UserRound size={18} />
                            </span>

                            <div>
                                <span className="profile-info-label">
                                    Full Name
                                </span>
                                <strong>{profile.fullName}</strong>
                            </div>
                        </div>

                        <div className="profile-info-item">
                            <span className="profile-info-icon">
                                <Mail size={18} />
                            </span>

                            <div>
                                <span className="profile-info-label">
                                    Email Address
                                </span>
                                <strong>
                                    {profile.email || "emily.carter@example.com"}
                                </strong>
                            </div>
                        </div>

                        <div className="profile-info-item">
                            <span className="profile-info-icon">
                                <BriefcaseBusiness size={18} />
                            </span>

                            <div>
                                <span className="profile-info-label">
                                    Job Role
                                </span>
                                <strong>{profile.role}</strong>
                            </div>
                        </div>

                        <div className="profile-info-item">
                            <span className="profile-info-icon">
                                <Building2 size={18} />
                            </span>

                            <div>
                                <span className="profile-info-label">
                                    Organization
                                </span>
                                <strong>
                                    {profile.organization}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="profile-security-note">
                        <ShieldCheck size={19} />

                        <div>
                            <strong>Your account is protected</strong>
                            <p>
                                Keep your account information secure and
                                contact your administrator if any details
                                need updating.
                            </p>
                        </div>
                    </div>
                </article>
            </div>
        </section>
    );
};

export default MyProfile;