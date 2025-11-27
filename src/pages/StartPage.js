import React from 'react';
import { useNavigate } from 'react-router-dom';
import './StartPage.css';

function StartPage() {
    const navigate = useNavigate();

    return (
        <div className="start-page">
            {/* 배경 장식들 */}
            <div className="floating-element floating-soju">🍶</div>
            <div className="floating-element floating-beer">🍺</div>
            <div className="floating-element floating-cocktail">🍹</div>
            <div className="floating-element floating-wine">🍷</div>

            {/* 메인 컨텐츠 */}
            <div className="main-content">
                {/* 로고 영역 */}
                <div className="logo-container">
                    <div className="logo-emoji">🍻</div>
                </div>

                {/* 타이틀 */}
                <h1 className="main-title">
                    <span className="title-part">나의</span>
                    <span className="title-part highlight">주량</span>
                    <span className="title-part">은</span>
                    <span className="title-part emphasized">시속 몇 잔?</span>
                </h1>

                {/* 시작 버튼 */}
                <button
                    className="start-btn"
                    onClick={() => navigate('/select')}
                >
                    <span className="btn-text">시작하기</span>
                    <div className="btn-decoration">
                        <span className="btn-icon">▶</span>
                    </div>
                </button>
            </div>

            {/* 하단 데코레이션 */}
            <div className="bottom-wave"></div>
        </div>
    );
}

export default StartPage;