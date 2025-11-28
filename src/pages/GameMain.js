import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import './GameMain.css';

function GameMain() {
    const navigate = useNavigate();
    const [gameStartTime] = useState(() => {
        // sessionStorage 우선, 없으면 localStorage 확인
        const savedTime = sessionStorage.getItem('gameStartTime') || localStorage.getItem('gameStartTime');
        return savedTime ? new Date(savedTime) : new Date();
    });
    const [elapsedTime, setElapsedTime] = useState('00:00:00');
    const [drinks, setDrinks] = useState({
        soju: 0,
        beer: 0,
        somaek: 0,
        fruit: 0
    });
    const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
    const roomCode = sessionStorage.getItem('roomCode') || localStorage.getItem('roomCode');


    // 컴포넌트 마운트 시 기존 술 잔 수 불러오기
    useEffect(() => {
        const fetchDrinkRecord = async () => {
            try {
                const response = await axios.get(`/api/drinks/${userId}`);
                setDrinks({
                    soju: response.data.sojuCount || 0,
                    beer: response.data.beerCount || 0,
                    somaek: response.data.somaekCount || 0,
                    fruit: response.data.fruitCount || 0
                });
            } catch (error) {
                console.error('술 기록 조회 실패:', error);
            }
        };

        if (userId) {
            fetchDrinkRecord();
        }
    }, [userId]);
    const [activeTab, setActiveTab] = useState('main');
    const [ranking, setRanking] = useState([]);
    const [participantCount, setParticipantCount] = useState(0);
    const [stompClient, setStompClient] = useState(null);

    // 경과 시간 업데이트
    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            const diff = now - gameStartTime;

            const hours = Math.floor(diff / 3600000);
            const minutes = Math.floor((diff % 3600000) / 60000);
            const seconds = Math.floor((diff % 60000) / 1000);

            setElapsedTime(
                `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
            );
        }, 1000);

        return () => clearInterval(timer);
    }, [gameStartTime]);

    // WebSocket으로 참가자 수 모니터링
    useEffect(() => {
        const socket = new SockJS('http://localhost:8080/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                console.log('WebSocket 연결됨');

                // 참가자 수 변경 구독
                client.subscribe(`/topic/room/${roomCode}/participants`, (message) => {
                    const data = JSON.parse(message.body);
                    setParticipantCount(data.count);

                    // 1명만 남으면 자동 종료
                    if (data.count === 1) {
                        alert('모든 참가자가 나갔습니다. 게임을 종료합니다.');
                        navigate('/result');
                    }
                });
            }
        });

        client.activate();
        setStompClient(client);

        // 초기 참가자 수 가져오기
        fetchParticipantCount();

        return () => {
            if (client) {
                client.deactivate();
            }
        };
    }, [roomCode, navigate]);

    const fetchParticipantCount = async () => {
        try {
            const response = await axios.get(`/api/rooms/${roomCode}/participants`);
            setParticipantCount(response.data);
        } catch (error) {
            console.error('참가자 수 조회 실패:', error);
        }
    };

    const fetchRanking = async () => {
        try {
            const response = await axios.get(`/api/users/ranking/${roomCode}`);
            setRanking(response.data);
        } catch (error) {
            console.error('랭킹 조회 실패:', error);
        }
    };

    const addDrink = async (drinkType, amount = 1) => {
        if (drinks[drinkType] + amount < 0) return; // 음수 방지

        try {
            await axios.post('/api/drinks', {
                userId: Number(userId),
                drinkType: drinkType,
                count: amount
            });

            setDrinks(prev => ({
                ...prev,
                [drinkType]: Math.max(0, prev[drinkType] + amount)
            }));
        } catch (error) {
            console.error('술 추가 실패:', error);
        }
    };

    const handleExit = () => {
        sessionStorage.setItem("userId", userId);
        navigate('/result');
    };

    const handleReactionTest = () => {
        navigate('/reaction');
    };

    const renderMainTab = () => (
        <div className="main-tab">
            <div className="timer-section card">
                <p className="timer-label">경과 시간</p>
                <p className="timer-value">{elapsedTime}</p>
            </div>

            <div className="drinks-section">
                <h3 className="section-title">술 기록하기</h3>

                <div className="drink-grid">
                    <div className="drink-item card">
                        <div className="drink-icon">🍶</div>
                        <p className="drink-name">소주</p>
                        <div className="drink-counter">
                            <button
                                className="counter-button"
                                onClick={() => addDrink('soju', -1)}
                            >
                                −
                            </button>
                            <span className="drink-count">{drinks.soju}</span>
                            <button
                                className="counter-button"
                                onClick={() => addDrink('soju', 1)}
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <div className="drink-item card">
                        <div className="drink-icon">🍺</div>
                        <p className="drink-name">맥주</p>
                        <div className="drink-counter">
                            <button
                                className="counter-button"
                                onClick={() => addDrink('beer', -1)}
                            >
                                −
                            </button>
                            <span className="drink-count">{drinks.beer}</span>
                            <button
                                className="counter-button"
                                onClick={() => addDrink('beer', 1)}
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <div className="drink-item card">
                        <div className="drink-icon">🍻</div>
                        <p className="drink-name">소맥</p>
                        <div className="drink-counter">
                            <button
                                className="counter-button"
                                onClick={() => addDrink('somaek', -1)}
                            >
                                −
                            </button>
                            <span className="drink-count">{drinks.somaek}</span>
                            <button
                                className="counter-button"
                                onClick={() => addDrink('somaek', 1)}
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <div className="drink-item card">
                        <div className="drink-icon">🍑</div>
                        <p className="drink-name">과일소주</p>
                        <div className="drink-counter">
                            <button
                                className="counter-button"
                                onClick={() => addDrink('fruit', -1)}
                            >
                                −
                            </button>
                            <span className="drink-count">{drinks.fruit}</span>
                            <button
                                className="counter-button"
                                onClick={() => addDrink('fruit', 1)}
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );


    const renderRankingTab = () => (
        <div className="ranking-tab">
            <h3 className="section-title">현재 순위</h3>
            {ranking.length === 0 ? (
                <div className="empty-ranking">
                    <p>아직 순위 정보가 없습니다</p>
                </div>
            ) : (
                <div className="ranking-list">
                    {ranking.map((user, index) => (
                        <div
                            key={user.userId}
                            className={`ranking-item card ${user.userId === Number(userId) ? 'my-rank' : ''}`}
                        >
                            <div className="rank-number">
                                {index === 0 && '🥇'}
                                {index === 1 && '🥈'}
                                {index === 2 && '🥉'}
                                {index > 2 && `${index + 1}위`}
                            </div>
                            <div className="rank-info">
                                <p className="rank-name">{user.userName}</p>
                                <p className="rank-score">소주 {user.totalSoju?.toFixed(1) || 0}잔</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="game-main">
            <div className="content-wrapper">
                {activeTab === 'main' && renderMainTab()}
                {activeTab === 'ranking' && renderRankingTab()}
            </div>

            <div className="bottom-nav">
                <div
                    className={`nav-item ${activeTab === 'main' ? 'active' : ''}`}
                    onClick={() => setActiveTab('main')}
                >
                    <div className="nav-icon">🍺</div>
                    <div className="nav-label">메인</div>
                </div>

                <div
                    className={`nav-item ${activeTab === 'ranking' ? 'active' : ''}`}
                    onClick={() => {
                        setActiveTab('ranking');
                        fetchRanking();
                    }}
                >
                    <div className="nav-icon">🏆</div>
                    <div className="nav-label">순위</div>
                </div>

                <div
                    className="nav-item"
                    onClick={handleReactionTest}
                >
                    <div className="nav-icon">⚡</div>
                    <div className="nav-label">순발력</div>
                </div>

                <div
                    className="nav-item"
                    onClick={handleExit}
                >
                    <div className="nav-icon">🚪</div>
                    <div className="nav-label">나가기</div>
                </div>
            </div>
        </div>
    );
}

export default GameMain;