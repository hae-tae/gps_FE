// src/pages/WaitingRoom.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import axios from 'axios';
import './WaitingRoom.css';

function WaitingRoom() {
    const navigate = useNavigate();
    const [roomCode, setRoomCode] = useState('');
    const [participantCount, setParticipantCount] = useState(0);
    const [stompClient, setStompClient] = useState(null);

    useEffect(() => {
        const code = sessionStorage.getItem('roomCode');
        setRoomCode(code);

        // 초기 참가자 수 가져오기
        fetchParticipantCount(code);

        // WebSocket 연결
        const socket = new SockJS('http://localhost:8080/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                console.log('WebSocket 연결됨');

                // 방 업데이트 구독
                client.subscribe(`/topic/room/${code}`, (message) => {
                    const data = JSON.parse(message.body);
                    if (data.participantCount !== undefined) {
                        setParticipantCount(data.participantCount);
                    }
                    if (data.status === 'STARTED') {
                        // 게임 시작 시간 저장
                        if (data.startTime) {
                            localStorage.setItem('gameStartTime', data.startTime);
                        }
                        navigate('/game');
                    }
                });
            },
            onStompError: (frame) => {
                console.error('STOMP 에러:', frame);
            }
        });

        client.activate();
        setStompClient(client);

        return () => {
            if (client) {
                client.deactivate();
            }
        };
    }, [navigate]);

    const fetchParticipantCount = async (code) => {
        try {
            const response = await axios.get(`/api/rooms/${code}/participants`);
            setParticipantCount(response.data);
        } catch (error) {
            console.error('참가자 수 조회 실패:', error);
        }
    };

    const handleStartGame = async () => {
        try {
            // 게임 시작 시간 저장
            const gameStartTime = new Date().toISOString();
            sessionStorage.setItem('gameStartTime', gameStartTime);
            localStorage.setItem('gameStartTime', gameStartTime);

            await axios.post(`/api/rooms/${roomCode}/start`);
            navigate('/game');
        } catch (error) {
            console.error('게임 시작 실패:', error);
            alert('게임 시작에 실패했습니다.');
        }
    };

    return (
        <div className="waiting-room">
            <div className="background-decoration">
                <div className="deco-leaf deco-leaf-1"></div>
                <div className="deco-leaf deco-leaf-2"></div>
            </div>

            <div className="content-container">
                <h2 className="page-title">대기실</h2>

                <div className="room-info card">
                    <div className="room-code-section">
                        <p className="room-code-label">방 코드</p>
                        <p className="room-code-value">{roomCode}</p>
                        <p className="room-code-hint">친구들에게 코드를 공유하세요!</p>
                    </div>

                    <div className="participant-section">
                        <div className="participant-icon">
                            👥
                        </div>
                        <p className="participant-count">{participantCount}명 참여 중</p>
                    </div>

                    <div className="waiting-animation">
                        <div className="dot dot-1"></div>
                        <div className="dot dot-2"></div>
                        <div className="dot dot-3"></div>
                    </div>
                </div>

                <div className="button-group">
                    <button
                        className="primary-button"
                        onClick={handleStartGame}
                    >
                        시작하기
                    </button>

                    <button
                        className="secondary-button"
                        onClick={() => navigate('/')}
                    >
                        나가기
                    </button>
                </div>
            </div>
        </div>
    );
}

export default WaitingRoom;