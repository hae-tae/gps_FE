import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import html2canvas from 'html2canvas';
import './ResultPage.css';

function ResultPage() {
    const navigate = useNavigate();
    const [result, setResult] = useState(null);
    const [finalRanking, setFinalRanking] = useState([]);
    const [loading, setLoading] = useState(true);
    const resultRef = useRef(null);
    const userId = sessionStorage.getItem('userId');
    const roomCode = sessionStorage.getItem('roomCode');

    useEffect(() => {
        fetchResult();
        fetchFinalRanking();
    }, []);

    const fetchResult = async () => {
        try {
            const response = await axios.post(`/api/users/${userId}/finish`);
            setResult(response.data);
        } catch (error) {
            console.error('결과 조회 실패:', error);
            alert('결과를 불러오는데 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const fetchFinalRanking = async () => {
        try {
            const response = await axios.get(`/api/users/final-ranking/${roomCode}`);
            setFinalRanking(response.data);
        } catch (error) {
            console.error('최종 랭킹 조회 실패:', error);
        }
    };

    const handleSaveImage = async () => {
        if (resultRef.current) {
            try {
                const canvas = await html2canvas(resultRef.current, {
                    backgroundColor: '#ffffff',
                    scale: 2
                });

                const link = document.createElement('a');
                link.download = `술자리_결과_${result.userName}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
            } catch (error) {
                console.error('이미지 저장 실패:', error);
                alert('이미지 저장에 실패했습니다.');
            }
        }
    };

    const getLevelEmoji = (level) => {
        const emojiMap = {
            '홍익인간': '🐣',
            '일청담다이버': '🌱',
            '술취한다람쥐': '💪',
            '술고래지망생': '🔥',
            '술먹는하마': '🐋'
        };
        return emojiMap[level] || '🍺';
    };

    if (loading) {
        return (
            <div className="result-page">
                <div className="spinner"></div>
                <p>결과를 불러오는 중...</p>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="result-page">
                <p>결과를 불러올 수 없습니다.</p>
                <button className="primary-button" onClick={() => navigate('/')}>
                    홈으로
                </button>
            </div>
        );
    }

    return (
        <div className="result-page">
            <div className="result-container" ref={resultRef}>
                <div className="result-header">
                    <h1 className="result-title">당신의 레벨은?</h1>
                    <div className="user-name">{result.userName}</div>
                </div>

                <div className="level-section card">
                    <div className="level-emoji">{getLevelEmoji(result.characterLevel)}</div>
                    <div className="level-text">LV. {result.characterLevel}</div>
                </div>

                <div className="stats-section">
                    <div className="stat-card card">
                        <div className="stat-icon">🍶</div>
                        <div className="stat-label">총 마신 양</div>
                        <div className="stat-value">소주 {result.totalSoju?.toFixed(1)}잔</div>
                    </div>

                    <div className="stat-card card">
                        <div className="stat-icon">⏱️</div>
                        <div className="stat-label">시속</div>
                        <div className="stat-value">{result.sojuPerHour?.toFixed(1)}잔/시간</div>
                    </div>

                    <div className="stat-card card">
                        <div className="stat-icon">⚡</div>
                        <div className="stat-label">평균 반응속도</div>
                        <div className="stat-value">{result.averageReactionTime?.toFixed(0)}ms</div>
                    </div>

                    <div className="stat-card card">
                        <div className="stat-icon">🏆</div>
                        <div className="stat-label">순위</div>
                        <div className="stat-value">{result.ranking}위</div>
                    </div>
                </div>

                <div className="comment-section card">
                    <p className="comment-text">{result.aiComment}</p>
                </div>

                {/* 최종 랭킹 */}
                {finalRanking.length > 0 && (
                    <div className="final-ranking-section">
                        <h3 className="section-title">🏆 최종 순위</h3>
                        <div className="ranking-list">
                            {finalRanking.map((user, index) => (
                                <div
                                    key={user.userId}
                                    className={`ranking-item ${user.userId === Number(userId) ? 'my-rank' : ''}`}
                                >
                                    <div className="rank-number">
                                        {index === 0 && '🥇'}
                                        {index === 1 && '🥈'}
                                        {index === 2 && '🥉'}
                                        {index > 2 && `${index + 1}위`}
                                    </div>
                                    <div className="rank-name">{user.userName}</div>
                                    <div className="rank-score">소주 {user.totalSoju?.toFixed(1)}잔</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="button-group">
                <button
                    className="primary-button"
                    onClick={handleSaveImage}
                >
                    📸 결과 저장하기
                </button>

                <button
                    className="secondary-button"
                    onClick={() => navigate('/')}
                >
                    홈으로
                </button>
            </div>
        </div>
    );
}

export default ResultPage;