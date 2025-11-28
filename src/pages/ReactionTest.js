import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import './ReactionTest.css';

function ReactionTest() {
    const navigate = useNavigate();
    const [stage, setStage] = useState('waiting'); // waiting, ready, countdown, test-waiting, green, result
    const [readyCount, setReadyCount] = useState(0);
    const [totalUsers, setTotalUsers] = useState(0);
    const [countdown, setCountdown] = useState(3);
    const [reactionTime, setReactionTime] = useState(null);
    const [isTooEarly, setIsTooEarly] = useState(false);
    const startTimeRef = useRef(null);
    const timeoutRef = useRef(null);
    const [stompClient, setStompClient] = useState(null);
    const [socketConnected, setSocketConnected] = useState(false);

    const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
    const roomCode = sessionStorage.getItem('roomCode') || localStorage.getItem('roomCode');

    useEffect(() => {
        // WebSocket 연결
        const socket = new SockJS('http://localhost:8080/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                console.log('순발력 게임 WebSocket 연결됨');

                // 순발력 게임 구독
                client.subscribe(`/topic/room/${roomCode}/reaction`, (message) => {
                    const data = JSON.parse(message.body);
                    console.log('순발력 게임 데이터:', data);

                    if (data.readyCount !== undefined) {
                        setReadyCount(data.readyCount);
                        setTotalUsers(data.totalUsers);
                    }

                    if (data.allReady) {
                        startCountdown();
                    }
                });

                // 초기 참가자 수 확인
                fetchParticipantCount();
            },
            onStompError: (error) => {
                console.error('STOMP 에러:', error);
            }
        });

        client.activate();
        setStompClient(client);

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            if (client) {
                client.deactivate();
            }
        };
    }, [roomCode])

    const [prevTime, setPrevTime] = useState(null);

    useEffect(() => {
        const fetchPrevReaction = async () => {
            try {
                const response = await axios.get(`/api/reaction/${userId}`);
                setPrevTime(response.data);  // ex: 350ms
            } catch (error) {
                console.error("이전 반응 속도 조회 실패:", error);
            }
        };

        fetchPrevReaction();
    }, [userId]);


    const fetchParticipantCount = async () => {
        try {
            const response = await axios.get(`/api/rooms/${roomCode}/participants`);
            setTotalUsers(response.data);
        } catch (error) {
            console.error('참가자 수 조회 실패:', error);
        }
    };

    const handleReady = () => {
        console.log('준비하기 버튼 클릭');
        setStage('ready');

        if (stompClient && stompClient.connected) {
            console.log('WebSocket으로 준비 메시지 전송');
            stompClient.publish({
                destination: `/app/room/${roomCode}/reaction-ready`,
                body: JSON.stringify({
                    userId: userId,
                    ready: true,
                    totalUsers: totalUsers
                })
            });
        } else {
            console.error('WebSocket이 연결되지 않음, 대기 중...');
            // 재연결 시도
            setTimeout(() => {
                if (stompClient && stompClient.connected) {
                    stompClient.publish({
                        destination: `/app/room/${roomCode}/reaction-ready`,
                        body: JSON.stringify({
                            userId: userId,
                            ready: true,
                            totalUsers: totalUsers
                        })
                    });
                } else {
                    // WebSocket 없이도 혼자 테스트 가능하도록
                    console.log('혼자 테스트 모드로 시작');
                    setTimeout(() => {
                        startCountdown();
                    }, 1000);
                }
            }, 1000);
        }


    };

    const startCountdown = () => {
        setStage('countdown');
        let count = 3;
        setCountdown(count);

        const interval = setInterval(() => {
            count--;
            if (count > 0) {
                setCountdown(count);
            } else {
                clearInterval(interval);
                setStage('test-waiting');
                startWaiting();
            }
        }, 1000);
    };

    const startWaiting = () => {
        // 랜덤 시간 후 초록색 표시 (2-5초)
        const randomDelay = Math.random() * 3000 + 2000;
        console.log('초록색까지 대기 시간:', randomDelay);

        timeoutRef.current = setTimeout(() => {
            setStage('green');
            startTimeRef.current = Date.now();
        }, randomDelay);
    };

    const handleClick = async () => {
        if (stage === 'test-waiting') {
            // 너무 빨리 클릭함
            setIsTooEarly(true);
            clearTimeout(timeoutRef.current);
            setTimeout(() => {
                setIsTooEarly(false);
                setStage('waiting');
            }, 2000);
            return;
        }

        if (stage === 'green') {
            const endTime = Date.now();
            const reactionMs = endTime - startTimeRef.current;
            setReactionTime(reactionMs);
            setStage('result');

            // 서버에 결과 저장
            try {
                await axios.post('/api/reactions', {
                    userId: Number(userId),
                    reactionTime: reactionMs
                });
                console.log('반응속도 저장 완료:', reactionMs);
            } catch (error) {
                console.error('반응속도 저장 실패:', error);
            }
        }
    };

    const renderContent = () => {
        if (stage === 'waiting') {
            return (
                <div className="test-content ready-content">
                    <h2 className="test-title">순발력 게임</h2>
                    <p className="test-description">
                        모두가 준비되면<br />
                        순발력 게임이 시작됩니다
                    </p>
                    <div className="ready-status">
                        <p className="ready-text">준비된 인원: {readyCount}/{totalUsers}</p>
                    </div>
                    <button
                        className="primary-button start-test-button"
                        onClick={handleReady}
                    >
                        준비하기
                    </button>
                </div>
            );
        }

        if (stage === 'ready') {
            return (
                <div className="test-content ready-content">
                    <h2 className="test-title">순발력 게임</h2>
                    <p className="test-description">
                        다른 사람을 기다리는 중...
                    </p>
                    <div className="ready-status">
                        <p className="ready-text">준비된 인원: {readyCount}/{totalUsers}</p>
                    </div>
                    <div className="waiting-animation">
                        <div className="dot dot-1"></div>
                        <div className="dot dot-2"></div>
                        <div className="dot dot-3"></div>
                    </div>
                </div>
            );
        }

        if (stage === 'countdown') {
            return (
                <div className="test-content countdown-content">
                    <div className="countdown-circle-reaction">
                        {countdown}
                    </div>
                    <p className="countdown-text">곧 게임이 시작됩니다!</p>
                </div>
            );
        }

        if (stage === 'test-waiting') {
            return (
                <div className="test-content waiting-content" onClick={handleClick}>
                    <p className="waiting-text">빨간 원이 초록색으로 바뀌면 클릭!</p>
                    <div className="waiting-circle"></div>
                    {isTooEarly && (
                        <p className="error-message">너무 빨리 눌렀어요!</p>
                    )}
                </div>
            );
        }

        if (stage === 'green') {
            return (
                <div className="test-content green-content" onClick={handleClick}>
                    <p className="green-text">지금!</p>
                    <div className="green-circle"></div>
                </div>
            );
        }

        if (stage === 'result') {
            const difference = prevTime ? reactionTime - prevTime : null;

            const diffDisplay = difference !== null && difference !== 0
                ? `${difference > 0 ? '+' : ''}${difference}ms`
                : null;

            const diffColor = difference > 0 ? '#D32744' : '#11BF99';

            return (
                <div className="test-content result-content">
                    <h2 className="result-title">당신의 순발력은?</h2>
                    <div className="result-box card">
                        <div className="result-time">{reactionTime}ms</div>
                        <div className="result-comment">
                            여기에 뭐 써야하지
                        </div>

                        {diffDisplay && (
                            <div className="result-detail" style={{ color: diffColor }}>
                                {diffDisplay}
                            </div>
                        )}
                    </div>

                    <div className="button-group">
                        <button
                            className="primary-button"
                            onClick={() => navigate('/game')}
                        >
                            게임 화면으로
                        </button>
                    </div>
                </div>
            );
        }

    };

    return (
        <div className={`reaction-test stage-${stage}`}>
            {renderContent()}
        </div>
    );
}

export default ReactionTest;