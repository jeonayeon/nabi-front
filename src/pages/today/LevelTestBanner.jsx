
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { getLevelTestHome } from '../../api/levelTestApi';

// TOD-01 · 최초 미응시 회원에게만 레벨테스트 안내
export default function LevelTestBanner() {
    const navigate = useNavigate();
    const [showBanner, setShowBanner] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        const fetchLevelTestHome = async () => {
            try {
                const result = await getLevelTestHome(controller.signal);
                if (controller.signal.aborted) return;

                setShowBanner(
                    result?.success === true
                    && result.isTestCompleted === false
                    && result.totalSessionCount === 0
                );
            } catch (err) {
                if (controller.signal.aborted) return;
                console.error('레벨테스트 응시 정보 조회 실패', {
                    status: err.response?.status,
                    code: err.code,
                });
            }
        };

        fetchLevelTestHome();
        return () => controller.abort();
    }, []);

    if (!showBanner) return null;

    return (
        <div className="cm-card lt-card lt-featured-banner">
            <span className="cm-line-item cm-lg lt-featured-icon">

                <svg
                    aria-hidden="true"
                    fill="none"
                    height="26"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                    width="26"
                >

                    <rect
                        x="5"
                        y="4"
                        width="14"
                        height="17"
                        rx="2"
                    />

                    <rect
                        x="9"
                        y="2"
                        width="6"
                        height="4"
                        rx="1"
                    />

                    <path d="m8 13 3 3 5-6" />

                </svg>

            </span>

            <div className="lt-featured-content">
                <span className="lt-featured-label">
                    맞춤 학습의 첫걸음
                </span>
                <b className="lt-featured-title">
                    레벨테스트로 나의 학습 수준을 확인해 보세요!
                </b>
                <div className="lt-featured-description">
                    과목별 실력과 취약 단원을 분석하고 나에게 필요한 학습 방향을 확인해요.
                </div>
                <div className="lt-featured-meta" style={{ marginTop: '8px' }}>
                    과목당 제한 시간 30분 · 선택 응시
                </div>
            </div>

            <button
                type="button"
                className="cm-btn cm-primary lt-featured-button"
                onClick={() => navigate('/level-test')}
            >
                레벨테스트 보기 →
            </button>
        </div>
    );
}
