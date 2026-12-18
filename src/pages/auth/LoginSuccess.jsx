import { useEffect } from "react"
import { kaxios } from "../../config"
import { tokenAtom, memberAtom } from "../../atoms"
import { useAtom, useSetAtom } from "jotai"
import { useNavigate } from "react-router-dom"



export default function LoginSuccess({fcmToken}) {

    const [token, setToken] = useAtom(tokenAtom)
    const setMember = useSetAtom(memberAtom)

    const navigate = useNavigate()

    useEffect(() => {
            if (!fcmToken) return   // 아직 fcmToken이 준비 안 됐으면 대기 - fcmToken이 아직 들어오기도 전에 useEffect가 실행되면 400 에러!

        kaxios(null, setToken).post("/auth/social")
            .then(res => {
                const newToken = res.headers.authorization

                // 사용자 정보는 /auth/social 응답 바디에 들어있음
                setMember(res.data)

                // FCM 토큰 등록 - 응답은 쓰지 않음 (바디가 비어있음)
                kaxios(newToken, setToken).post("/member", null, {
                    params: { fcmToken }
                }).catch(err => {
                    console.log(err)
                })

                navigate(res.data.role === "ADMIN" ? "/admin/dashboard" : "/today")
            })
            .catch(err => {
                console.log(err)
            })
    }, [fcmToken])


    
    return(<>
    </>)
}


// 소셜 로그인 성공 시, 
// 1) 처음 여길 들릴 땐, 1분짜리 refreshToken인 temp_token만 가지고 옴
// 2) 그럼 얘가 다시 /auth/social로 보냄 그럼 거기서 createAllToken 함수에 의해 accessToken과 refreshToken 둘 다 재발급되어서 res로 돌아옴
//    그때 일반 로그인과 똑같이 헤더에 accessToken, 헤더+쿠키에 refreshToken, 바디에 사용자 정보 담아왔으니까 똑같이 처리하면 됨