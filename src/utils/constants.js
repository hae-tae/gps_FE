// src/utils/constants.js

// 술 종류별 소주 환산 비율
export const DRINK_CONVERSION = {
    soju: 1.0,
    beer: 0.3,
    somaek: 1.3,
    makgeolli: 0.4,
    fruit: 0.7,
};

// 술 종류별 이모지
export const DRINK_EMOJI = {
    soju: '🍶',
    beer: '🍺',
    somaek: '🍻',
    makgeolli: '🍶',
    fruit: '🍑',
};

// 술 종류별 이름
export const DRINK_NAMES = {
    soju: '소주',
    beer: '맥주',
    somaek: '소맥',
    makgeolli: '막걸리',
    fruit: '과일소주',
};

// 레벨별 이모지
export const LEVEL_EMOJI = {
    홍익인간: '🐣',
    일청담다이버: '🌱',
    술취한다람쥐: '💪',
    술고래지망생: '🔥',
    술먹는하마: '🐋',
};

// 순위 이모지
export const RANK_EMOJI = {
    1: '🥇',
    2: '🥈',
    3: '🥉',
};

// 로컬 스토리지 키
export const STORAGE_KEYS = {
    ROOM_CODE: 'roomCode',
    USER_ID: 'userId',
    USER_NAME: 'userName',
    GAME_START_TIME: 'gameStartTime',
};

// WebSocket 토픽
export const WS_TOPICS = {
    ROOM_UPDATE: (roomCode) => `/topic/room/${roomCode}`,
    DRINK_UPDATE: (roomCode) => `/topic/room/${roomCode}/drinks`,
    RANKING_UPDATE: (roomCode) => `/topic/room/${roomCode}/ranking`,
};

// 게임 상태
export const GAME_STATUS = {
    WAITING: 0,
    STARTED: 1,
    ENDED: 2,
};

// 반응속도 평가 기준 (ms)
export const REACTION_RATING = {
    EXCELLENT: { max: 200, text: '매우 빠름! 🔥', color: '#4CAF50' },
    GOOD: { max: 300, text: '빠름! 👍', color: '#8BC34A' },
    AVERAGE: { max: 400, text: '보통 😊', color: '#FFC107' },
    SLOW: { max: Infinity, text: '느림 🐢', color: '#FF9800' },
};

// 페이지 경로
export const ROUTES = {
    HOME: '/',
    SELECT: '/select',
    WAITING: '/waiting',
    GAME: '/game',
    REACTION: '/reaction',
    RESULT: '/result',
};

export default {
    DRINK_CONVERSION,
    DRINK_EMOJI,
    DRINK_NAMES,
    LEVEL_EMOJI,
    RANK_EMOJI,
    STORAGE_KEYS,
    WS_TOPICS,
    GAME_STATUS,
    REACTION_RATING,
    ROUTES,
};