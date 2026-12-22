import { getDefaultStore } from 'jotai'
import { scoreRevisionAtom, tokenAtom } from './atoms'
import axios from "axios"
import { resolvePath } from "react-router"

export const baseUrl = "http://localhost:8080"
export const reactUrl = "http://localhost:5173"

// 실제 크레딧 차감·복구가 끝날 수 있는 요청만 헤더에 알린다.
function notifyCreditChange(config, data) {
    const path = config?.url?.split('?')[0]?.replace(/^\/api\//, '/');
    if (!path) return;
    const charge = config.method === 'post' && (
        /^\/problems\/(upload|\d+\/grading|recognition\/jobs\/\d+\/payment)$/.test(path) ||
        /^\/(wrong-notes\/\d+\/retry|level-test\/\d+\/analyze)$/.test(path) ||
        /^\/((naesin|jeongsi)Planer\/confirm|plan\/study\/(concept|problems))$/.test(path)
    );
    const recognition = /^\/problems\/\d+\/recognition\/status$/.test(path) &&
        ['SUCCESS', 'FAILED', 'PAYMENT_PENDING'].includes(data?.status);
    if (charge || recognition) window.dispatchEvent(new Event('membership-updated'));
}

export function showCreditShort(required, remaining, token = getDefaultStore().get(tokenAtom)) {
    if (token && token === getDefaultStore().get(tokenAtom) && Number.isFinite(required)
        && Number.isFinite(remaining) && remaining >= 0 && required > remaining) {
        window.dispatchEvent(new CustomEvent('credit-short', { detail: { required, remaining, token } }));
    }
}

export const kaxios = (token, setToken) => {
    let instance = axios.create({
        baseURL: baseUrl,
        withCredentials: true, 
    })

    token && instance.interceptors.request.use((config)=>{
        config.headers.Authorization=token;
        return config;
    })

    instance.interceptors.response.use(
        response=>{
            if(response.headers.authorization){
                setToken(response.headers.authorization)
            }
            // 성적 등록·수정·삭제가 성공한 경우에만 공유 캐시를 갱신해요.
            const { method, url } = response.config
            if (method === 'post' && /^\/mypage\/score\/(naesin|mock)\//.test(url)) {
                const store = getDefaultStore()
                const current = store.get(tokenAtom)
                if (current && (token === current || response.headers.authorization === current)) {
                    store.set(scoreRevisionAtom, revision => revision + 1)
                }
            }
            notifyCreditChange(response.config, response.data);
            return response;
        },
        error=>{
            notifyCreditChange(error.config);
            const details = error.response?.data;
            if (error.response?.status === 402 && details?.error === 'CREDIT_SHORT'
                && token && token === getDefaultStore().get(tokenAtom)) {
                showCreditShort(details.required, details.remaining, token);
            }
            if(error.response && error.response.status){
                switch(error.response.status){
                    case 401:
                    case 403:
                        // window.location.href=`/`; break;
                    default: return Promise.reject(error);
                }
            }
            return Promise.reject(error);
        }
    )
    return instance;
}