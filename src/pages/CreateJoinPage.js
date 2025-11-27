import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CreateJoinPage.css';

function CreateJoinPage() {
    const navigate = useNavigate();
    const [mode, setMode] = useState('select'); // 'select', 'create', 'join'
    const [roomName, setRoomName] = useState('');
    const [userName, setUserName] = useState('');
    const [roomCode, setRoomCode] = useState('');
    const [loading, setLoading] = useState(false);

    // 컴포넌트 마운트 시 이전 세션 데이터 완전히 초기화
    useEffect(() => {
        // 이전 데이터 완전 삭제
        sessionStorage.clear();

        // 새로운 탭/창임을 표시
        const tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        sessionStorage.setItem('tabId', tabId);
    }, []);

    // AI로 랜덤 방 이름 생성
    const generateRoomName = async () => {
        try {
            const response = await axios.get('/api/rooms/generate-name');
            setRoomName(response.data.roomName);
        } catch (error) {
            console.error('방 이름 생성 실패:', error);
            setRoomName('즐거운 술자리');
        }
    };

    useEffect(() => {
        if (mode === 'create') {
            generateRoomName();
        }
    }, [mode]);

    const handleCreateRoom = async () => {
        if (!roomName.trim() || !userName.trim()) {
            alert('방 이름과 닉네임을 입력해주세요.');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('/api/rooms', {
                roomName: roomName.trim(),
                userName: userName.trim()
            });

            // sessionStorage 사용 (탭별로 독립적)
            const tabId = sessionStorage.getItem('tabId');
            sessionStorage.setItem('roomCode', response.data.roomCode);
            sessionStorage.setItem('userId', response.data.userId);
            sessionStorage.setItem('userName', userName.trim());

            // localStorage에도 저장하되, tabId와 함께
            localStorage.setItem(`user_${tabId}`, JSON.stringify({
                roomCode: response.data.roomCode,
                userId: response.data.userId,
                userName: userName.trim()
            }));

            navigate('/waiting');
        } catch (error) {
            console.error('방 생성 실패:', error);
            alert('방 생성에 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const handleJoinRoom = async () => {
        if (!roomCode.trim() || !userName.trim()) {
            alert('방 코드와 닉네임을 입력해주세요.');
            return;
        }

        if (roomCode.length !== 4) {
            alert('방 코드는 4자리 숫자입니다.');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('/api/rooms/join', {
                roomCode: roomCode.trim(),
                userName: userName.trim()
            });

            // sessionStorage 사용 (탭별로 독립적)
            const tabId = sessionStorage.getItem('tabId');
            sessionStorage.setItem('roomCode', response.data.roomCode);
            sessionStorage.setItem('userId', response.data.userId);
            sessionStorage.setItem('userName', userName.trim());

            // localStorage에도 저장하되, tabId와 함께
            localStorage.setItem(`user_${tabId}`, JSON.stringify({
                roomCode: response.data.roomCode,
                userId: response.data.userId,
                userName: userName.trim()
            }));

            navigate('/waiting');
        } catch (error) {
            console.error('방 참여 실패:', error);
            alert(error.response?.data?.message || '방 참여에 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    if (mode === 'select') {
        return (
            <div className="create-join-page">
                <div className="background-decoration">
                    <div className="deco-leaf deco-leaf-1"></div>
                    <div className="deco-leaf deco-leaf-2"></div>
                </div>

                <div className="content-container fade-in">
                    <h2 className="page-title">시작하기</h2>

                    <div className="button-group">
                        <button
                            className="option-button primary-button"
                            onClick={() => setMode('create')}
                        >
                            방 만들기
                        </button>

                        <button
                            className="option-button secondary-button"
                            onClick={() => setMode('join')}
                        >
                            참여하기
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (mode === 'create') {
        return (
            <div className="create-join-page">
                <div className="background-decoration">
                    <div className="deco-leaf deco-leaf-1"></div>
                    <div className="deco-leaf deco-leaf-2"></div>
                </div>

                <div className="content-container fade-in">
                    <h2 className="page-title">방 만들기</h2>

                    <div className="form-container card">
                        <div className="input-group">
                            <label className="input-label">방 이름</label>
                            <div className="input-with-button">
                                <input
                                    type="text"
                                    className="input-field"
                                    value={roomName}
                                    onChange={(e) => setRoomName(e.target.value)}
                                    placeholder="방 이름을 입력하세요"
                                />
                                <button
                                    className="refresh-button"
                                    onClick={generateRoomName}
                                    title="새로운 이름 생성"
                                >
                                    🔄
                                </button>
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label">닉네임</label>
                            <input
                                type="text"
                                className="input-field"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                placeholder="닉네임을 입력하세요"
                            />
                        </div>

                        <div className="button-group">
                            <button
                                className="primary-button"
                                onClick={handleCreateRoom}
                                disabled={loading}
                            >
                                {loading ? '생성 중...' : '방 만들기'}
                            </button>

                            <button
                                className="secondary-button"
                                onClick={() => setMode('select')}
                            >
                                뒤로
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (mode === 'join') {
        return (
            <div className="create-join-page">
                <div className="background-decoration">
                    <div className="deco-leaf deco-leaf-1"></div>
                    <div className="deco-leaf deco-leaf-2"></div>
                </div>

                <div className="content-container fade-in">
                    <h2 className="page-title">참여하기</h2>

                    <div className="form-container card">
                        <div className="input-group">
                            <label className="input-label">방 코드 (4자리)</label>
                            <input
                                type="text"
                                className="input-field code-input"
                                value={roomCode}
                                onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                placeholder="1234"
                                maxLength={4}
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label">닉네임</label>
                            <input
                                type="text"
                                className="input-field"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                placeholder="닉네임을 입력하세요"
                            />
                        </div>

                        <div className="button-group">
                            <button
                                className="primary-button"
                                onClick={handleJoinRoom}
                                disabled={loading}
                            >
                                {loading ? '참여 중...' : '참여하기'}
                            </button>

                            <button
                                className="secondary-button"
                                onClick={() => setMode('select')}
                            >
                                뒤로
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

export default CreateJoinPage;