import { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { kaxios } from '../../config';
import { tokenAtom, memberAtom } from '../../atoms';

/**
 * 알림 설정
 * URL: /mypage/notiSetting
 *
 * member.notification_settings 칼럼 (JSON)
 * {"study":true,"payment":true,"inquiry":true,"notice":true}
 *
 * 프론트 그룹 ↔ category 매핑
 *   학습(study)       → PLAN, AI, JOKBO, CONSULT
 *   이용권·결제(payment) → PAYMENT
 *   문의(inquiry)      → REPORT, CERT
 *   공지사항(notice)    → NOTICE, SYSTEM
 */



const SETTING_LIST = [
  {
    key: 'study',
    section: '학습',
    label: '학습 알림',
    desc: '플랜 점검, AI 분석, 족보, 상담 답변 알림을 받아요',
  },
  {
    key: 'payment',
    section: '이용권 · 결제',
    label: '결제 · 포인트 알림',
    desc: '결제 예정일, 포인트 적립 알림을 받아요',
  },
  {
    key: 'inquiry',
    section: '문의 · 오류 신고',
    label: '문의 · 신고 답변 알림',
    desc: '1:1 문의, 오류 신고, 합격인증 결과 알림을 받아요',
  },
  {
    key: 'notice',
    section: '공지사항',
    label: '공지사항 알림',
    desc: '서비스 점검, 업데이트 등 새 공지가 올라오면 알려 줘요',
  },
];

const DEFAULT_SETTINGS = { study: true, payment: true, inquiry: true, notice: true };




export default function MyPageNotiSetting() {


  const [token, setToken] = useAtom(tokenAtom);
  const [member, setMember] = useAtom(memberAtom);   // 저장 성공 시 아톰도 같이 갱신하려고 setter까지 받아옴
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);



  // 1. 초기 로드 — member 아톰에서 알림 설정 꺼냄 
  useEffect(() => {
    if (!member?.notificationSettings) return;
    try {
      const parsed = typeof member.notificationSettings === 'string'
        ? JSON.parse(member.notificationSettings)
        : member.notificationSettings;
      setSettings(prev => ({ ...prev, ...parsed }));   // ...prev가 기존 DEFAULT_SETTINGS를 복사하고, ...parsed가 DB에서 가져온 값으로 덮어쓰는 거
    } catch (e) {
      console.log('알림 설정 파싱 실패', e);
    }
  }, [member]);

  // 2. 토글 변경 → 즉시 저장
  //    저장 성공 시 memberAtom 도 함께 갱신해야 다른 페이지 갔다 와도 설정이 유지돼 보임
  //    (atom 안에는 JSON 문자열 형태로 저장돼 있으므로 stringify)
  const handleToggle = async (key) => {
    const prev = settings;
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    try {
      await kaxios(token, setToken).put('/member/notificationSettings', next);
      setMember({ ...member, notificationSettings: JSON.stringify(next) });
    } catch (e) {
      console.log('알림 설정 저장 실패', e);
      setSettings(prev);
    }
  };



  return (
    <div className="cm-stack cm-s24">
      <div className="cm-page-head" style={{ marginBottom: 0 }}>
        <div className="cm-crumb">마이페이지</div>
        <div className="cm-ph-title">
          <span className="cm-ph-icon">
            <svg aria-hidden="true" className="cm-icon" fill="none" height="22"
              stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
              strokeWidth="1.8" viewBox="0 0 24 24" width="22">
              <circle className="cm-i-fill" cx="12" cy="12" r="3" />
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
            </svg>
          </span>
          <h1>알림 설정</h1>
        </div>
        <p className="cm-ph-desc">받고 싶은 알림을 골라요</p>
      </div>

      {SETTING_LIST.map((it) => (
        <section key={it.key} className="cm-card cm-strong my-noti-card">
          <h2 className="cm-sec-title">{it.section}</h2>
          <div className="cm-list">
            <div className="cm-li" style={{ padding: '6px 0' }}>
              <span className="cm-grow">
                {it.label}
                <span className="cm-tiny cm-muted" style={{ display: 'block' }}>{it.desc}</span>
              </span>
              <label className="cm-toggle" aria-label={it.label}>
                <input
                  type="checkbox"
                  checked={settings[it.key]}
                  onChange={() => handleToggle(it.key)}
                />
                <span></span>
              </label>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}