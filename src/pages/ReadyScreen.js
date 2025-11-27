// src/pages/ReadyScreen.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import './ReadyScreen.css';

function ReadyScreen() {
    const navigate = useNavigate();
    const [isReady, setIsReady] = useState(false);
    const [readyUsers, setReadyUsers] = useState([]);
    const [allReady, setAllReady] = useState(false);
    const [countdown, setCountdown] = useState(null);
    const [stompClient, setStompClient] = useState(null);

    const roomCode = sessionStorage.getItem('roomCode');
    const userId = sessionStorage.getItem('userId');
    const userName = sessionStorage.getItem('userName');

    useEffect(() => {
        // WebSocket 연결
        const socket = new SockJS('http://localhost:8080/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                console.log('WebSocket 연결됨');

                // 준비 상태 구독
                client.subscribe(`/topic/room/${roomCode}/ready`, (message) => {
                    const data = JSON.parse(message.body);

                    if (data.readyUsers) {
                        setReadyUsers(data.readyUsers);
                    }

                    if (data.allReady) {
                        setAllReady(true);
                        startCountdown();
                    }

                    if (data.startGame) {
                        // 게임 시작 시간 저장
                        sessionStorage.setItem('gameStartTime', data.startTime);
                        navigate('/game');
                    }
                });
            }
        });

        client.activate();
        setStompClient(client);

        return () => {
            if (client) {
                client.deactivate();
            }
        };
    }, [roomCode, navigate]);

    const startCountdown = () => {
        let count = 3;
        setCountdown(count);

        const interval = setInterval(() => {
            count--;
            if (count > 0) {
                setCountdown(count);
            } else {
                clearInterval(interval);
                // 서버에 게임 시작 알림
                if (stompClient) {
                    stompClient.publish({
                        destination: `/app/room/${roomCode}/start-game`,
                        body: JSON.stringify({ startTime: new Date().toISOString() })
                    });
                }
            }
        }, 1000);
    };

    const handleReady = () => {
        setIsReady(true);

        if (stompClient) {
            stompClient.publish({
                destination: `/app/room/${roomCode}/ready`,
                body: JSON.stringify({
                    userId: userId,
                    userName: userName,
                    ready: true
                })
            });
        }
    };

    return (
        <div className="ready-screen">
            <div className="background-decoration">
                <div className="deco-leaf deco-leaf-1"></div>
                <div className="deco-leaf deco-leaf-2"></div>
            </div>

            <div className="content-container">
                <h2 className="page-title">게임 준비</h2>

                {countdown !== null ? (
                    <div className="countdown-container">
                        <div className="countdown-circle">{countdown}</div>
                        <p className="countdown-text">잠시 후 게임이 시작됩니다!</p>
                    </div>
                ) : (
                    <>
                        <div className="ready-info card">
                            <div className="ready-icon">
                                {isReady ? '✅' : '⏳'}
                            </div>
                            <p className="ready-status">
                                {isReady ? '준비 완료!' : '준비 버튼을 눌러주세요'}
                            </p>

                            <div className="ready-users-list">
                                <p className="list-title">참가자 목록</p>
                                {readyUsers.map((user, index) => (
                                    <div key={index} className="ready-user-item">
                                        <span className="user-name">{user.userName}</span>
                                        <span className="user-status">
                      {user.ready ? '✅ 준비됨' : '⏳ 대기 중'}
                    </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {!isReady && (
                            <button
                                className="primary-button ready-button"
                                onClick={handleReady}
                            >
                                준비하기
                            </button>
                        )}

                        {allReady && (
                            <p className="all-ready-text">모두 준비되었습니다! 곧 시작합니다...</p>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default ReadyScreen;