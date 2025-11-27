// src/utils/api.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// 요청 인터셉터
api.interceptors.request.use(
    (config) => {
        // 필요시 토큰 추가
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 응답 인터셉터
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response) {
            console.error('API Error:', error.response.data);
        }
        return Promise.reject(error);
    }
);

// Room APIs
export const roomAPI = {
    generateName: () => api.get('/api/rooms/generate-name'),
    createRoom: (data) => api.post('/api/rooms', data),
    joinRoom: (data) => api.post('/api/rooms/join', data),
    startGame: (roomCode) => api.post(`/api/rooms/${roomCode}/start`),
    getParticipants: (roomCode) => api.get(`/api/rooms/${roomCode}/participants`),
};

// Drink APIs
export const drinkAPI = {
    addDrink: (data) => api.post('/api/drinks', data),
    getDrinkRecord: (userId) => api.get(`/api/drinks/${userId}`),
};

// Reaction Test APIs
export const reactionAPI = {
    saveReaction: (data) => api.post('/api/reactions', data),
    getReaction: (userId) => api.get(`/api/reactions/${userId}`),
};

// User APIs
export const userAPI = {
    finishGame: (userId) => api.post(`/api/users/${userId}/finish`),
    getRanking: (roomCode) => api.get(`/api/users/ranking/${roomCode}`),
};

export default api;