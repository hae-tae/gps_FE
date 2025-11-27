// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import StartPage from './pages/StartPage';
import CreateJoinPage from './pages/CreateJoinPage';
import WaitingRoom from './pages/WaitingRoom';
import GameMain from './pages/GameMain';
import ReactionTest from './pages/ReactionTest';
import ResultPage from './pages/ResultPage';
import './App.css';

function App() {
    return (
        <Router>
            <div className="App">
                <Routes>
                    <Route path="/" element={<StartPage />} />
                    <Route path="/select" element={<CreateJoinPage />} />
                    <Route path="/waiting" element={<WaitingRoom />} />
                    <Route path="/game" element={<GameMain />} />
                    <Route path="/reaction" element={<ReactionTest />} />
                    <Route path="/result" element={<ResultPage />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;