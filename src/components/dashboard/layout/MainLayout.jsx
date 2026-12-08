import { useEffect, useState } from "react";

import { Outlet, useNavigate } from "react-router-dom";

import { toast } from "react-toastify";

import Footer from "./footer/Footer";
import Header from "./header/Header";

import apiClient from "../../../config/apiClient";
import LoadingSpinner from "../../../utils/LoadingSpinner";

const MainLayout = ({
    activeScreen,
    setActiveScreen,
}) => {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(true);

    useEffect(() => {
        let active = true;

        const fetchProfile = async () => {
            const token = sessionStorage.getItem("accessToken");

            if (!token) {
                navigate("/login", { replace: true });
                return;
            }

            try {
                const response = await apiClient.get("/user/profile");

                const result = response.data;

                const user =
                    result.user ||
                    result.data?.user ||
                    result.data ||
                    result.profile;

                if (!user) {
                    throw new Error(
                        result.message ||
                        "Profile information was not returned."
                    );
                }

                if (active) {
                    setProfile(user);
                }

            } catch (error) {
                if (!active) return;

                if (error.response?.status === 401) {
                    sessionStorage.removeItem("accessToken");

                    toast.error(
                        error.response.data?.message ||
                        "Your session expired. Please log in again."
                    );

                    navigate("/login", { replace: true });
                    return;
                }

                toast.error(
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to load admin profile."
                );

            } finally {
                if (active) {
                    setLoadingProfile(false);
                }
            }
        };

        fetchProfile();

        return () => {
            active = false;
        };

    }, [navigate]);

    if (!sessionStorage.getItem("accessToken")) {
        return null;
    }

    return (
        <div className="dashboard-container">

            <Header
                profile={profile}
                activeScreen={activeScreen}
                setActiveScreen={setActiveScreen}
            />

            <main className="dashboard-content">

                {loadingProfile ? (
                    <LoadingSpinner />
                ) : profile ? (

                    <Outlet
                        context={{
                            profile,
                            setProfile,
                            activeScreen,
                            setActiveScreen,
                        }}
                    />

                ) : (

                    <div className="profile-loading">
                        Unable to load account details.
                        Please refresh the page.
                    </div>

                )}

            </main>

            <Footer />

        </div>
    );
};

export default MainLayout;