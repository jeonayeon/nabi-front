import { useState } from 'react';
import axiosInstance from '../api/axiosInstance';

export default function ConnectionTest() {

    const [message, setMessage] = useState('');

    const handleTest = () => {
        axiosInstance.get('/connection-test')
            .then(res => {
                setMessage(res.data);
            })
            .catch(err => {
                console.log(err);
                setMessage('연결 실패');
            });
    };

    return (
        <div style={{ padding: '30px' }}>
            <h2>NABI 서버 연결 테스트</h2>

            <button onClick={handleTest}>
                연결 확인
            </button>

            <p>{message}</p>
        </div>
    );
}