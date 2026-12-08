import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
    UserRound,
    Camera,
    Mail,
    BriefcaseBusiness,
    Building2,
    LockKeyhole,
    Save,
    ShieldCheck,
    CircleCheck,
    ArrowLeft,
} from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";

import apiClient from "../../config/apiClient";
import { getProfileImageUrl } from "../../utils/tools";

const Settings = () => {
    const {
        profile: sharedProfile,
        setProfile: setSharedProfile,
    } = useOutletContext();

    const [profile, setProfile] = useState(sharedProfile || {});
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [saving, setSaving] = useState(false);

    const navigate = useNavigate();

    // Load the shared profile and clear any unsaved image preview.
    useEffect(() => {
        if (sharedProfile) {
            setProfile(sharedProfile);
        }
    }, [sharedProfile]);

    // Release temporary browser preview URLs.
    useEffect(() => {
        if (!imagePreview || !imagePreview.startsWith("blob:")) {
            return;
        }

        return () => URL.revokeObjectURL(imagePreview);
    }, [imagePreview]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5 MB.");
            event.target.value = "";
            return;
        }

        // Keep the actual File object for Multer.
        setSelectedImage(file);

        // Show the new image immediately, before saving.
        setImagePreview(URL.createObjectURL(file));
    };


    const handleSubmit = async (event) => {
        event.preventDefault();

        // Only validate password when the user wants to change it.
        if (newPassword || confirmPassword) {
            if (!newPassword || !confirmPassword) {
                toast.error("Enter and confirm your new password.");
                return;
            }

            if (newPassword.length < 8) {
                toast.error("Password must contain at least 8 characters.");
                return;
            }

            if (newPassword !== confirmPassword) {
                toast.error("Passwords do not match.");
                return;
            }
        }

        setSaving(true);

        try {
            const formData = new FormData();

            formData.append("fullName", profile.fullName || "");
            formData.append("email", profile.email || "");
            formData.append("phone", profile.phone || "");
            formData.append("role", profile.role || "");
            formData.append("department", profile.department || "");
            formData.append("organization", profile.organization || "");

            if (newPassword) {
                formData.append("newPassword", newPassword);
                formData.append("confirmPassword", confirmPassword);
            }

            if (selectedImage) {
                formData.append("profileImage", selectedImage);
            }

            const response = await apiClient.put(
                "/user/profile",
                formData
            );

            if (!response.data.success) {
                throw new Error(
                    response.data.message || "Failed to save profile."
                );
            }

            const updatedProfile = response.data.user || response.data.data;

            setProfile(updatedProfile);
            setSharedProfile(updatedProfile);
            setSelectedImage(null);
            setImagePreview("");
            setNewPassword("");
            setConfirmPassword("");

            toast.success("Profile updated successfully.");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to save profile."
            );
        } finally {
            setSaving(false);
        }
    };

    // Prefer the unsaved preview; otherwise show the saved image.
    const displayedImage = imagePreview || getProfileImageUrl(profile?.profileImage);

    return (
        <section className="account-page settings-page">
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
                        <h2>Edit Profile</h2>
                    </div>
                </div>

                <div className="profile-active-badge">
                    <CircleCheck size={15} />
                    Active Account
                </div>
            </header>

            <form
                className="settings-form"
                onSubmit={handleSubmit}
                encType="multipart/form-data"
            >
                <div className="settings-layout">
                    <aside className="settings-sidebar">
                        <div className="settings-avatar-section">
                            <div className="settings-avatar">
                                {displayedImage ? (
                                    <img
                                        src={displayedImage}
                                        alt="Profile preview"
                                        onError={(event) => {
                                            event.currentTarget.style.display = "none";
                                        }}
                                    />
                                ) : (
                                    <UserRound
                                        size={45}
                                        strokeWidth={1.5}
                                    />
                                )}
                            </div>

                            <h3>{profile?.fullName || "Your Name"}</h3>
                            <p>{profile?.role || "Administrator"}</p>

                            <label className="settings-upload-btn">
                                <Camera size={15} />
                                Change Photo

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImageChange}
                                    aria-label="Upload profile picture"
                                />
                            </label>

                            <span className="settings-upload-hint">
                                JPG, PNG or WEBP · Max 5 MB
                            </span>

                            {/* {selectedImage && (
                                <span className="settings-upload-hint">
                                    New image selected — save to apply
                                </span>
                            )} */}
                        </div>

                        <div className="settings-sidebar-divider" />

                        <div className="settings-sidebar-note">
                            <ShieldCheck size={19} />

                            <div>
                                <strong>Keep your profile updated</strong>
                                <p>
                                    Maintain accurate contact details so
                                    your team can identify and reach you.
                                </p>
                            </div>
                        </div>
                    </aside>

                    <div className="settings-details">
                        <div className="profile-card-heading">
                            <div>
                                <h3>Personal Information</h3>
                            </div>
                        </div>

                        <div className="settings-border" />

                        <div className="settings-fields">
                            <div className="settings-field">
                                <label htmlFor="fullName">Full Name</label>

                                <div className="settings-input-wrap">
                                    <UserRound size={17} />
                                    <input
                                        id="fullName"
                                        name="fullName"
                                        value={profile?.fullName || ""}
                                        onChange={handleChange}
                                        placeholder="Enter full name"
                                        autoComplete="name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="settings-field">
                                <label htmlFor="email">Email Address</label>

                                <div className="settings-input-wrap">
                                    <Mail size={17} />
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={profile?.email || ""}
                                        onChange={handleChange}
                                        placeholder="Enter email address"
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="settings-field">
                                <label htmlFor="role">Job Role</label>

                                <div className="settings-input-wrap">
                                    <BriefcaseBusiness size={17} />
                                    <select
                                        id="role"
                                        name="role"
                                        value={profile?.role || ""}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="Hospital Admin">
                                            Hospital Admin
                                        </option>
                                        <option value="Hospital User">
                                            Hospital User
                                        </option>
                                        <option value="Administrator">
                                            Administrator
                                        </option>
                                        <option value="Manager">
                                            Manager
                                        </option>
                                        <option value="Staff">
                                            Staff
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="settings-field">
                                <label htmlFor="organization">
                                    Organization
                                </label>

                                <div className="settings-input-wrap">
                                    <Building2 size={17} />
                                    <input
                                        id="organization"
                                        name="organization"
                                        value={profile?.organization || ""}
                                        onChange={handleChange}
                                        placeholder="Enter organization"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="settings-security-heading">
                            <div>
                                <h3>Change Password</h3>
                            </div>
                        </div>

                        <div className="settings-border" />

                        <div className="settings-fields settings-password-fields">
                            <div className="settings-field">
                                <label htmlFor="newPassword">
                                    New Password
                                </label>

                                <div className="settings-input-wrap">
                                    <LockKeyhole size={17} />
                                    <input
                                        id="newPassword"
                                        type="password"
                                        value={newPassword}
                                        onChange={(event) =>
                                            setNewPassword(event.target.value)
                                        }
                                        placeholder="Enter new password"
                                        autoComplete="new-password"
                                        minLength={8}
                                    />
                                </div>
                            </div>

                            <div className="settings-field">
                                <label htmlFor="confirmPassword">
                                    Confirm Password
                                </label>

                                <div className="settings-input-wrap">
                                    <LockKeyhole size={17} />
                                    <input
                                        id="confirmPassword"
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(event) =>
                                            setConfirmPassword(event.target.value)
                                        }
                                        placeholder="Confirm new password"
                                        autoComplete="new-password"
                                        minLength={8}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="settings-actions">
                            <button
                                type="submit"
                                className="settings-save-btn"
                                disabled={saving}
                            >
                                <Save size={16} />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </section>
    );
};

export default Settings;