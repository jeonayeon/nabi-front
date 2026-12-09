import { getDefaultStore } from "jotai";
import { tokenAtom } from "../atoms";
import { kaxios, baseUrl } from "../config";

const store = getDefaultStore();

// ========================================
// 1. 로그인 토큰 조회
// ========================================
const getAccessToken = () => {
    try {
        const savedToken = sessionStorage.getItem("token");

        if (!savedToken) {
            return null;
        }

        const token = JSON.parse(savedToken);

        return typeof token === "string" ? token : null;
    } catch {
        return null;
    }
};

// ========================================
// 2. JWT 인증 Axios 생성
// ========================================
const createAuthenticatedInstance = () => {
    const token = getAccessToken();

    const setToken = (newToken) => {
        store.set(tokenAtom, newToken);
    };

    const instance = kaxios(token, setToken);

    instance.defaults.baseURL = `${baseUrl}/api`;

    return instance;
};

// ========================================
// 3. 공통 API 요청 처리
// ========================================
const axiosInstance = {
    get: (url, config) => {
        return createAuthenticatedInstance().get(url, config);
    },

    post: (url, data, config) => {
        return createAuthenticatedInstance().post(url, data, config);
    },

    put: (url, data, config) => {
        return createAuthenticatedInstance().put(url, data, config);
    },

    patch: (url, data, config) => {
        return createAuthenticatedInstance().patch(url, data, config);
    },

    delete: (url, config) => {
        return createAuthenticatedInstance().delete(url, config);
    }
};

export default axiosInstance;