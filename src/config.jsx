import { getDefaultStore } from 'jotai'
import { scoreRevisionAtom, tokenAtom } from './atoms'
import axios from "axios"
import { resolvePath } from "react-router"

export const baseUrl = "http://localhost:8080"
export const reactUrl = "http://localhost:5173"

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
            return response;
        },
        error=>{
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