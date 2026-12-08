import { Spin } from "antd";

const LoadingSpinner = () => {
    return (
        <div className="loading-spinner-container">
            <Spin size="large" color="#1e3a8a" />
        </div>
    );
};

export default LoadingSpinner;