import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
    UserRound,
    LockKeyhole,
    Mail,
    ShieldCheck,
    HeartHandshake,
    ArrowLeft,
    EyeOff,
    Eye,
} from "lucide-react";

import apiClient from "../config/apiClient";

const Login = () => {
    const navigate = useNavigate();

    const [stage, setStage] = useState("login");
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [otp, setOtp] = useState("");
    const [challengeToken, setChallengeToken] = useState("");
    const [loading, setLoading] = useState(false);

    const otpInputRefs = useRef([]);

    // Register a new user
    const handleRegister = async (e) => {
        e.preventDefault();

        if (!fullName.trim() || !email.trim() || !password) {
            toast.error("Please fill in all fields.");
            return;
        }

        if (password.length < 8) {
            toast.error("Password must contain at least 8 characters.");
            return;
        }

        try {
            setLoading(true);

            const response = await apiClient.post("/user/register", {
                fullName: fullName.trim(),
                email: email.trim(),
                password,
            });

            toast.success(
                response.data?.message ||
                "Account created successfully. Please log in."
            );

            setPassword("");
            setStage("login");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to create your account."
            );
        } finally {
            setLoading(false);
        }
    };

    // Login with email and password
    const handleLogin = async (e) => {
        e.preventDefault();

        if (!email.trim() || !password) {
            toast.error("Enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await apiClient.post("/user/login", {
                email: email.trim(),
                password,
            });

            const data = response.data;

            if (data.status !== "otp_sent" || !data.challengeToken) {
                throw new Error(
                    data.message || "Unable to start email verification."
                );
            }

            setChallengeToken(data.challengeToken);
            setOtp("");
            setStage("otp");

            toast.success(
                data.message || "Verification code sent to your email."
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Login failed."
            );
        } finally {
            setLoading(false);
        }
    };

    // Verify the email OTP
    const handleVerifyOTP = async (e) => {
        e.preventDefault();

        if (!/^\d{6}$/.test(otp)) {
            toast.error("Enter the 6-digit verification code.");
            return;
        }

        try {
            setLoading(true);

            const response = await apiClient.post("/user/verify-otp", {
                challengeToken,
                otp,
            });

            const data = response.data;
            const accessToken = data.accessToken || data.data?.accessToken;

            if (!accessToken) {
                throw new Error(
                    data.message || "Access token was not returned."
                );
            }

            sessionStorage.setItem("accessToken", accessToken);

            toast.success("Login successful.");
            navigate("/", { replace: true });
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "OTP verification failed."
            );
        } finally {
            setLoading(false);
        }
    };


    // Link the verified Google account
    const handleGoogleSuccess = async (credentialResponse) => {
        if (!credentialResponse.credential) {
            toast.error("Google identity verification failed.");
            return;
        }

        try {
            setLoading(true);

            const response = await apiClient.post("/user/link-google", {
                challengeToken,
                credential: credentialResponse.credential,
            });

            const data = response.data;
            const accessToken = data.accessToken || data.data?.accessToken;

            if (!accessToken) {
                throw new Error(
                    data.message || "Access token was not returned."
                );
            }

            sessionStorage.setItem("accessToken", accessToken);

            toast.success("Google account verified. Login successful.");
            navigate("/", { replace: true });
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Google verification failed."
            );
        } finally {
            setLoading(false);
        }
    };

    // Switch between Login and Register
    const switchStage = (nextStage) => {
        setStage(nextStage);
        setPassword("");
        setOtp("");
        setChallengeToken("");
    };

    return (
        <div className="login-page">
            <div className="header-brand">
                <div className="brand-icon">
                    <HeartHandshake size={22} />
                </div>

                <div>
                    <h1 className="brand-title">
                        MEDDENT BENEFITS ACCELERATOR (POC)
                    </h1>
                </div>
            </div>

            <div className="login-card">
                {/* LOGIN FORM */}
                {stage === "login" && (
                    <>
                        <h2>Login</h2>

                        <form onSubmit={handleLogin}>
                            <div className="form-group">
                                <label htmlFor="login-email">
                                    Email address
                                </label>

                                <div className="login-input-wrapper">
                                    <Mail
                                        className="login-input-icon"
                                        size={19}
                                    />

                                    <input
                                        id="login-email"
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
                                        autoComplete="username"
                                        required
                                    />
                                </div>
                            </div>


                            <div className="form-group">
                                <label htmlFor="login-password">
                                    Password
                                </label>

                                <div className="login-input-wrapper">
                                    <LockKeyhole
                                        className="login-input-icon"
                                        size={19}
                                    />

                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        aria-pressed={showPassword}
                                    >
                                        {showPassword ? (
                                            <EyeOff size={19} />
                                        ) : (
                                            <Eye size={19} />
                                        )}
                                    </button>
                                </div>
                            </div>


                            <button
                                type="submit"
                                className="login-button"
                                disabled={loading}
                            >
                                {loading ? "Please wait..." : "Login"}
                            </button>
                        </form>

                        <button
                            type="button"
                            className="back-button"
                            onClick={() => switchStage("register")}
                            disabled={loading}
                        >
                            Don't have an account? Register
                        </button>
                    </>
                )}

                {/* REGISTER FORM */}
                {stage === "register" && (
                    <>
                        <h2>Create Account</h2>

                        <p className="login-subtitle">
                            Register your account to get started.
                        </p>

                        <form onSubmit={handleRegister}>
                            <div className="form-group">
                                <label htmlFor="register-name">
                                    Full name
                                </label>

                                <div className="login-input-wrapper">
                                    <UserRound
                                        className="login-input-icon"
                                        size={19}
                                    />

                                    <input
                                        id="register-name"
                                        type="text"
                                        placeholder="Enter your full name"
                                        value={fullName}
                                        onChange={(e) =>
                                            setFullName(e.target.value)
                                        }
                                        autoComplete="name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="register-email">
                                    Email address
                                </label>

                                <div className="login-input-wrapper">
                                    <Mail
                                        className="login-input-icon"
                                        size={19}
                                    />

                                    <input
                                        id="register-email"
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="register-password">
                                    Password
                                </label>

                                <div className="login-input-wrapper">
                                    <LockKeyhole
                                        className="login-input-icon"
                                        size={19}
                                    />

                                    <input
                                        id="register-password"
                                        type="password"
                                        placeholder="Create a password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        autoComplete="new-password"
                                        minLength={8}
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="login-button"
                                disabled={loading}
                            >
                                {loading ? "Creating account..." : "Register"}
                            </button>

                            <button
                                type="button"
                                className="back-button"
                                onClick={() => switchStage("login")}
                                disabled={loading}
                            >
                                <ArrowLeft size={16} />
                                Back to Login
                            </button>
                        </form>
                    </>
                )}

                {/* EMAIL OTP FORM */}

                {/* EMAIL OTP FORM */}
                {stage === "otp" && (
                    <>
                        <div className="otp-heading">
                            <div className="otp-title-row">
                                <ShieldCheck
                                    size={26}
                                    className="otp-title-icon"
                                />
                                <h2>Verify OTP</h2>
                            </div>

                            <p className="login-subtitle">
                                Enter the 6-digit verification code.
                            </p>
                        </div>

                        <form onSubmit={handleVerifyOTP}>
                            <div className="form-group">
                                {/* <label> Email verification code </label> */}

                                <div className="otp-box-container">
                                    {Array.from({ length: 6 }).map((_, index) => (
                                        <input
                                            key={index}
                                            ref={(element) => {
                                                otpInputRefs.current[index] = element;
                                            }}
                                            className="otp-square-input"
                                            type="password"
                                            inputMode="numeric"
                                            autoComplete={index === 0 ? "one-time-code" : "off"}
                                            aria-label={`OTP digit ${index + 1}`}
                                            value={otp[index] || ""}
                                            maxLength={1}
                                            required
                                            onChange={(e) => {
                                                const digit = e.target.value.replace(/\D/g, "").slice(-1);

                                                const digits = otp.split("");
                                                digits[index] = digit;

                                                const nextOtp = digits.join("").slice(0, 6);
                                                setOtp(nextOtp);

                                                if (digit && index < 5) {
                                                    otpInputRefs.current[index + 1]?.focus();
                                                }
                                            }}
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === "Backspace" &&
                                                    !otp[index] &&
                                                    index > 0
                                                ) {
                                                    otpInputRefs.current[index - 1]?.focus();
                                                }

                                                if (e.key === "ArrowLeft" && index > 0) {
                                                    otpInputRefs.current[index - 1]?.focus();
                                                }

                                                if (e.key === "ArrowRight" && index < 5) {
                                                    otpInputRefs.current[index + 1]?.focus();
                                                }
                                            }}
                                            onPaste={(e) => {
                                                e.preventDefault();

                                                const pasted = e.clipboardData
                                                    .getData("text")
                                                    .replace(/\D/g, "")
                                                    .slice(0, 6);

                                                if (!pasted) return;

                                                setOtp(pasted);

                                                const focusIndex = Math.min(pasted.length, 5);
                                                otpInputRefs.current[focusIndex]?.focus();
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="login-button"
                                disabled={loading || otp.length !== 6}
                            >
                                {loading ? "Verifying..." : "Verify OTP"}
                            </button>

                            <button
                                type="button"
                                className="back-button"
                                onClick={() => switchStage("login")}
                                disabled={loading}
                            >
                                <ArrowLeft size={16} />
                                Back to Login
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default Login;