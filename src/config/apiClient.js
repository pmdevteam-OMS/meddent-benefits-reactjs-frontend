import axios from "axios";

const apiClient = axios.create({
    baseURL: "http://localhost:3001/api",
    timeout: 15000,
});

apiClient.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default apiClient;