import { useState, useEffect, useRef } from "react";
import HuntPhaserCanvas from "./HuntPhaserCanvas.jsx";
import "./hunt.css";

const QUESTIONS = [
  { id: 1, text: "What is 7 × 8?", options: ["54", "56", "48", "63"], answer: 1, topic: "Multiplication" },
  { id: 2, text: "What is the square root of 144?", options: ["10", "14", "12", "16"], answer: 2, topic: "Roots" },
  { id: 3, text: "How many sides does a hexagon have?", options: ["5", "7", "8", "6"], answer: 3, topic: "Geometry" },
  { id: 4, text: "What is 15% of 200?", options: ["25", "30", "35", "20"], answer: 1, topic: "Percentages" },
  { id: 5, text: "What is 2⁵?", options: ["16", "64", "32", "10"], answer: 2, topic: "Powers" },
  { id: 6, text: "What is 144 ÷ 12?", options: ["13", "14", "11", "12"], answer: 3, topic: "Division" },
];

const TOTAL_STEPS = QUESTIONS.length;

const BADGE = { name: "Math Explorer", desc: "Completed the quest without giving up!", icon: "🏆" };

const HINTS = [
  "Think about your times tables!",
  "Try breaking it into smaller steps.",
  "Remember the formula you learned.",
  "Work backwards from the answer.",
  "Count carefully.",
  "Use long division.",
];

const FUN_FACTS = [
  "5-6-7-8 trick: 56 = 7×8!",
  "√144 = 12 because 12×12 = 144.",
  "Hex means six in Greek!",
  "15% = 10% + 5% → 20 + 10 = 30.",
  "2⁵ = 2×2×2×2×2 = 32.",
  "144 ÷ 12 = 12, a perfect square!",
];

export default function App() {
  const [screen, setScreen] = useState("home"); // home | game | feedback | reward
  const [step, setStep] = useState(0);
  const [coins, setCoins] = useState(0);
  const [xp, setXp] = useState(0);
  const [selected, setSelected] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [hintsUsed, setHintsUsed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [wrongStreak, setWrongStreak] = useState(0);
  const [coinAnim, setCoinAnim] = useState(false);
  const timerRef = useRef(null);

  const q = QUESTIONS[step];

  useEffect(() => {
    if (screen === "game" && selected === null) {
      setTimeLeft(30);
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { clearInterval(timerRef.current); handleAnswer(-1); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [screen, step, selected]);

  function handleAnswer(idx) {
    clearInterval(timerRef.current);
    setSelected(idx);
    const correct = idx === q.answer;
    setIsCorrect(correct);
    if (correct) {
      const earned = Math.max(5, Math.round(10 + (timeLeft / 30) * 10) - (hintsUsed ? 3 : 0));
      const xpEarned = 50 + (hintsUsed ? 0 : 10);
      setCoins(c => c + earned);
      setXp(x => x + xpEarned);
      setCoinAnim(true);
      setTimeout(() => setCoinAnim(false), 800);
      setWrongStreak(0);
    } else {
      setWrongStreak(w => w + 1);
    }
    setScreen("feedback");
  }

  function next() {
    if (isCorrect) {
      if (step + 1 >= TOTAL_STEPS) { setScreen("reward"); }
      else { setStep(s => s + 1); setScreen("game"); setSelected(null); setIsCorrect(null); setHintsUsed(false); setShowHint(false); }
    } else {
      setScreen("game"); setSelected(null); setIsCorrect(null); setShowHint(false);
    }
  }

  function restart() { setStep(0); setCoins(0); setXp(0); setScreen("home"); setSelected(null); setIsCorrect(null); setHintsUsed(false); setShowHint(false); setWrongStreak(0); }

  const progress = step / TOTAL_STEPS;
  const timerPct = timeLeft / 30;

  return (
    <div className="hunt-root">
      <HuntPhaserCanvas isActive={screen !== "home"} />

      <div className="hunt-shell">

        {/* HOME */}
        {screen === "home" && (
          <div className="hunt-home">
            <div className="float hunt-hero-icon">🗺️</div>
            <div className="hunt-title-tag">Quest Edition</div>
            <h1 className="hunt-title">Quiz<br/><span className="hunt-title-accent">Treasure</span> Hunt</h1>
            <p className="hunt-subtitle">Answer questions. Move forward.<br/>Reach the chest. Claim your glory.</p>
            <div className="hunt-stat-row">
              {[["6", "Questions"], ["🪙", "Coins"], ["⚡", "XP"]].map(([icon, label]) => (
                <div key={label} className="hunt-stat-card">
                  <div className="hunt-stat-icon">{icon}</div>
                  <div className="hunt-stat-label">{label}</div>
                </div>
              ))}
            </div>
            <button className="btn-main glow hunt-btn-wide hunt-btn-primary" onClick={() => setScreen("map")}>
              Start Quest ✦
            </button>
          </div>
        )}

        {/* MAP */}
        {screen === "map" && (
          <div className="hunt-map">
            <div className="hunt-header-row">
              <div>
                <div className="hunt-chapter-tag">Chapter 1</div>
                <div className="hunt-chapter-title">The Math Forest</div>
              </div>
              <div className="hunt-chip-row">
                <div className="hunt-chip hunt-chip-coin">🪙 {coins}</div>
                <div className="hunt-chip hunt-chip-xp">⚡ {xp}</div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="hunt-progress-track">
              <div className="hunt-progress-fill" style={{ width: `${progress * 100}%` }} />
            </div>

            {/* Path */}
            <div className="hunt-path-card">
              <div className="hunt-path-row">
                {QUESTIONS.map((_, i) => (
                  <div key={i} className="hunt-path-node" style={{ flex: i < QUESTIONS.length - 1 ? 1 : 0 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: i === step ? 16 : 14, fontWeight: 700, flexShrink: 0,
                      background: i < step ? "#7c3aed" : i === step ? "#f59e0b" : "#1a1035",
                      border: `2px solid ${i < step ? "#a855f7" : i === step ? "#fbbf24" : "#2d1f6e"}`,
                      color: i < step ? "#fff" : i === step ? "#0f0a1e" : "#4b5563",
                      transform: i === step ? "scale(1.15)" : "scale(1)",
                      transition: "all 0.3s ease",
                      boxShadow: i === step ? "0 0 16px #f59e0b88" : "none",
                      zIndex: i === step ? 1 : 0,
                    }}>
                      {i < step ? "✓" : i === step ? "★" : i + 1}
                    </div>
                    {i < QUESTIONS.length - 1 && (
                      <div style={{ flex: 1, height: 3, background: i < step ? "#7c3aed" : "#1a1035", borderRadius: 2, margin: "0 2px", transition: "background 0.4s ease" }} />
                    )}
                  </div>
                ))}
                <div style={{ width: 44, height: 44, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, background: step >= TOTAL_STEPS ? "#f59e0b" : "#1a1035", border: "2px solid #2d1f6e", flexShrink: 0, marginLeft: 2 }}>
                  🏴‍☠️
                </div>
              </div>
              <div className="hunt-path-label-row">
                <span className="hunt-path-label">Start</span>
                <span className="hunt-path-label-accent">Treasure</span>
              </div>
            </div>

            {/* Current step info */}
            <div className="hunt-step-card">
              <div>
                <div className="hunt-step-tag">Step {step + 1} of {TOTAL_STEPS}</div>
                <div className="hunt-step-topic">{q.topic}</div>
              </div>
              <div className="hunt-step-reward">+10–20 🪙</div>
            </div>

            <button className="btn-main hunt-btn-medium hunt-btn-primary" onClick={() => setScreen("game")}>
              Answer Step {step + 1} →
            </button>
          </div>
        )}

        {/* GAME */}
        {screen === "game" && (
          <div className="slide">
            <div className="hunt-game-header">
              <button className="hunt-back-btn" onClick={() => setScreen("map")}>← Map</button>
              <div className="hunt-timer-chip">
                <span style={{ color: timeLeft < 10 ? "#ef4444" : "#e5e7eb" }}>⏱ {timeLeft}s</span>
              </div>
            </div>

            {/* Timer bar */}
            <div className="hunt-timer-track">
              <div style={{ height: "100%", width: `${timerPct * 100}%`, background: timerPct > 0.5 ? "#22c55e" : timerPct > 0.25 ? "#f59e0b" : "#ef4444", borderRadius: 4, transition: "width 1s linear, background 0.5s" }} />
            </div>

            <div className="hunt-question-card">
              <div className="hunt-topic-pill">{q.topic}</div>
              <p className="hunt-question-text">{q.text}</p>
            </div>

            {/* Hint */}
            {showHint && (
              <div className="hunt-hint">
                <span style={{ fontSize: 16 }}>💡</span>
                <span>{HINTS[step]}</span>
              </div>
            )}

            {/* Options */}
            {q.options.map((opt, i) => (
              <button key={i} className="opt hunt-option" disabled={selected !== null} onClick={() => handleAnswer(i)}>
                <span className="hunt-option-label">
                  {["A","B","C","D"][i]}
                </span>
                {opt}
              </button>
            ))}

            <div className="hunt-game-footer">
              {!hintsUsed ? (
                <button className="hunt-hint-btn" onClick={() => { setShowHint(true); setHintsUsed(true); }}>
                  💡 Hint (−3 🪙)
                </button>
              ) : <div />}
              <span className="hunt-step-count">{step + 1} / {TOTAL_STEPS}</span>
            </div>
          </div>
        )}

        {/* FEEDBACK */}
        {screen === "feedback" && (
          <div className="pop hunt-feedback">
            <div className="hunt-feedback-icon" style={{ animation: isCorrect ? "float 1.5s ease-in-out infinite" : "" }}>
              {isCorrect ? "🎉" : "😅"}
            </div>
            <h2 className="hunt-feedback-title" style={{ color: isCorrect ? "#4ade80" : "#f87171" }}>
              {isCorrect ? "Correct!" : "Not quite!"}
            </h2>
            <p className="hunt-feedback-text">
              {isCorrect ? FUN_FACTS[step] : `The answer was: ${q.options[q.answer]}`}
            </p>

            {isCorrect && (
              <div className="hunt-reward-row">
                <div className="hunt-reward-card">
                  <div className="hunt-reward-value" style={{ color: "#f59e0b" }}>+{Math.max(5, Math.round(10 + (timeLeft / 30) * 10) - (hintsUsed ? 3 : 0))} 🪙</div>
                  <div className="hunt-reward-label">COINS</div>
                </div>
                <div className="hunt-reward-card">
                  <div className="hunt-reward-value" style={{ color: "#a78bfa" }}>+{hintsUsed ? 50 : 60} ⚡</div>
                  <div className="hunt-reward-label">XP</div>
                </div>
              </div>
            )}

            {wrongStreak >= 2 && !isCorrect && (
              <div className="hunt-tip">
                💡 Tip: {HINTS[step]}
              </div>
            )}

            <div className="hunt-feedback-progress">
              <div className="hunt-feedback-track">
                <div className="hunt-feedback-fill" style={{ width: `${(isCorrect ? step + 1 : step) / TOTAL_STEPS * 100}%` }} />
              </div>
              <span className="hunt-feedback-step">Step {isCorrect ? step + 1 : step} → {isCorrect ? step + 2 <= TOTAL_STEPS ? step + 2 : "🏴‍☠️" : step + 1}</span>
            </div>

            <button className="btn-main hunt-btn-full" onClick={next} style={{ background: isCorrect ? "linear-gradient(135deg, #7c3aed, #a855f7)" : "linear-gradient(135deg, #374151, #4b5563)", color: "#fff" }}>
              {isCorrect ? (step + 1 >= TOTAL_STEPS ? "Open Treasure! 🏴‍☠️" : "Move Forward →") : "Try Again →"}
            </button>
          </div>
        )}

        {/* REWARD */}
        {screen === "reward" && (
          <div className="hunt-reward">
            <div className="hunt-reward-icon" style={{ animation: "float 2s ease-in-out infinite" }}>🏴‍☠️</div>
            <div className="hunt-reward-tag">Treasure Found!</div>
            <h1 className="hunt-reward-title">Quest Complete!</h1>
            <p className="hunt-reward-text">You conquered The Math Forest</p>

            <div className="hunt-reward-grid">
              {[["🪙", coins, "Coins"], ["⚡", xp, "XP"], ["🎯", TOTAL_STEPS, "Answered"]].map(([icon, val, label]) => (
                <div key={label} className="hunt-reward-stat">
                  <div className="hunt-reward-stat-icon">{icon}</div>
                  <div className="hunt-reward-stat-value">{val}</div>
                  <div className="hunt-reward-stat-label">{label}</div>
                </div>
              ))}
            </div>

            {/* Badge */}
            <div className="hunt-badge">
              <div className="hunt-badge-glow" />
              <div className="hunt-badge-tag">Badge Unlocked</div>
              <div className="hunt-badge-icon">🏆</div>
              <div className="hunt-badge-name">{BADGE.name}</div>
              <div className="hunt-badge-desc">{BADGE.desc}</div>
            </div>

            <div className="hunt-btn-row">
              <button className="btn-main hunt-btn-secondary" onClick={restart}>
                ↩ Replay
              </button>
              <button className="btn-main hunt-btn-cta" onClick={restart}>
                Next Chapter ✦
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}