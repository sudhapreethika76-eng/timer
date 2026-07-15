import React, { useState, useEffect, useRef } from 'react';
import './style.css';

const Home = () => {
  // Navigation State
  const [currentView, setCurrentView] = useState('calculator'); // 'calculator' | 'timer'
  const [isDark, setIsDark] = useState(false);

  // --- Calculator State ---
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState([]);
  const historyEndRef = useRef(null);

  // --- Time Features State ---
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const [timerInput, setTimerInput] = useState('');
  const [timerTime, setTimerTime] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // --- Calculator Methods ---
  const fact = (n) => {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  };

  useEffect(() => {
    historyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleClick = (value) => setInput((prev) => prev + value);
  const handleClear = () => { setInput(''); setResult(''); };
  const handleClearEntry = () => setInput('');
  const handleBackspace = () => setInput((prev) => prev.slice(0, -1));
  const handleCopy = () => {
    const textToCopy = result || input || '0';
    navigator.clipboard.writeText(textToCopy);
    alert('Copied to clipboard: ' + textToCopy);
  };
  const toggleTheme = () => setIsDark(!isDark);

  const handleMemory = (action) => {
    const currentValue = Number(result || input || 0);
    switch (action) {
      case 'MC': setMemory(0); break;
      case 'MR': setInput((prev) => prev + memory.toString()); break;
      case 'M+': setMemory((prev) => prev + currentValue); break;
      case 'M-': setMemory((prev) => prev - currentValue); break;
      case 'MS': setMemory(currentValue); break;
      default: break;
    }
  };

  const calculate = () => {
    try {
      if (!input) return;
      let expression = input
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/cbrt\(/g, 'Math.cbrt(')
        .replace(/abs\(/g, 'Math.abs(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/exp\(/g, 'Math.exp(')
        .replace(/π/g, 'Math.PI')
        .replace(/e/g, 'Math.E')
        .replace(/\^/g, '**')
        .replace(/(\d+)!/g, 'fact($1)');

      // eslint-disable-next-line no-new-func
      const calcResult = new Function('fact', 'return ' + expression)(fact);
      
      if (calcResult === Infinity || Number.isNaN(calcResult)) {
        setResult('Error');
      } else {
        const formattedResult = Math.round(calcResult * 100000000) / 100000000;
        const resStr = formattedResult.toString();
        setResult(resStr);
        setHistory((prev) => [...prev, { expr: input, res: resStr }]);
      }
    } catch (error) {
      setResult('Error');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (currentView !== 'calculator') return;
      const key = e.key;
      if (/^[0-9+\-*/.%()!^]$/.test(key)) { e.preventDefault(); handleClick(key); }
      if (key === 'Enter' || key === '=') { e.preventDefault(); calculate(); }
      if (key === 'Backspace') { e.preventDefault(); handleBackspace(); }
      if (key === 'Escape') { e.preventDefault(); handleClear(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [input, currentView]);


  // --- Stopwatch & Timer Methods ---
  useEffect(() => {
    let swInterval;
    if (isStopwatchRunning) {
      swInterval = setInterval(() => {
        setStopwatchTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(swInterval);
  }, [isStopwatchRunning]);

  useEffect(() => {
    let tmInterval;
    if (isTimerRunning) {
      tmInterval = setInterval(() => {
        setTimerTime((prev) => {
          if (prev <= 1) {
            clearInterval(tmInterval);
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(tmInterval);
  }, [isTimerRunning]);

  const formatTime = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Stopwatch Handlers
  const handleSwStart = () => setIsStopwatchRunning(true);
  const handleSwPause = () => setIsStopwatchRunning(false);
  const handleSwReset = () => { setIsStopwatchRunning(false); setStopwatchTime(0); };

  // Timer Handlers
  const handleTimerInputChange = (e) => {
    const val = e.target.value;
    setTimerInput(val);
    if (!isTimerRunning) {
      setTimerTime(parseInt(val, 10) || 0);
    }
  };

  const handleTmStart = () => {
    if (!isTimerRunning && timerTime === 0 && timerInput) {
      setTimerTime(parseInt(timerInput, 10));
    }
    if (timerTime > 0 || parseInt(timerInput, 10) > 0) {
      setIsTimerRunning(true);
    }
  };
  const handleTmPause = () => setIsTimerRunning(false);
  const handleTmReset = () => { setIsTimerRunning(false); setTimerTime(0); setTimerInput(''); };

  // --- Render ---
  return (
    <div className={`app-container ${isDark ? 'dark-theme' : 'light-theme'}`}>
      
      {currentView === 'calculator' ? (
        <div className="calculator-layout relative-container">
          {/* Next Button in bottom right corner */}
          <button className="btn-floating bottom-right" onClick={() => setCurrentView('timer')}>
            Next ➔
          </button>
          
          <div className="calculator">
            <div className="calc-header">
              <button className="btn-small" onClick={toggleTheme}>
                {isDark ? '☀️ Light' : '🌙 Dark'}
              </button>
              <button className="btn-small" onClick={handleCopy}>📋 Copy</button>
            </div>

            <div className="display">
              <div className="input-expression">{input || '0'}</div>
              <div className="result">{result}</div>
            </div>

            <div className="buttons-grid">
              <button className="btn mem" onClick={() => handleMemory('MC')}>MC</button>
              <button className="btn mem" onClick={() => handleMemory('MR')}>MR</button>
              <button className="btn mem" onClick={() => handleMemory('M+')}>M+</button>
              <button className="btn mem" onClick={() => handleMemory('M-')}>M-</button>
              <button className="btn mem" onClick={() => handleMemory('MS')}>MS</button>

              <button className="btn sci" onClick={() => handleClick('**2')}>x²</button>
              <button className="btn sci" onClick={() => handleClick('**3')}>x³</button>
              <button className="btn sci" onClick={() => handleClick('**')}>xʸ</button>
              <button className="btn sci" onClick={() => handleClick('exp(')}>eˣ</button>
              <button className="btn sci" onClick={() => handleClick('1/')}>1/x</button>

              <button className="btn sci" onClick={() => handleClick('sqrt(')}>√</button>
              <button className="btn sci" onClick={() => handleClick('cbrt(')}>∛</button>
              <button className="btn sci" onClick={() => handleClick('!')}>x!</button>
              <button className="btn sci" onClick={() => handleClick('log(')}>log</button>
              <button className="btn sci" onClick={() => handleClick('ln(')}>ln</button>

              <button className="btn sci" onClick={() => handleClick('sin(')}>sin</button>
              <button className="btn sci" onClick={() => handleClick('cos(')}>cos</button>
              <button className="btn sci" onClick={() => handleClick('tan(')}>tan</button>
              <button className="btn sci" onClick={() => handleClick('abs(')}>|x|</button>
              <button className="btn sci" onClick={() => handleClick('π')}>π</button>

              <button className="btn clear" onClick={handleClear}>C</button>
              <button className="btn clear" onClick={handleClearEntry}>CE</button>
              <button className="btn backspace" onClick={handleBackspace}>⌫</button>
              <button className="btn sci" onClick={() => handleClick('(')}>(</button>
              <button className="btn sci" onClick={() => handleClick(')')}>)</button>

              <button className="btn num" onClick={() => handleClick('7')}>7</button>
              <button className="btn num" onClick={() => handleClick('8')}>8</button>
              <button className="btn num" onClick={() => handleClick('9')}>9</button>
              <button className="btn operator" onClick={() => handleClick('%')}>mod</button>
              <button className="btn operator" onClick={() => handleClick('/')}>÷</button>

              <button className="btn num" onClick={() => handleClick('4')}>4</button>
              <button className="btn num" onClick={() => handleClick('5')}>5</button>
              <button className="btn num" onClick={() => handleClick('6')}>6</button>
              <button className="btn operator" onClick={() => handleClick('*')}>×</button>
              <button className="btn operator" onClick={() => handleClick('-')}>-</button>

              <button className="btn num" onClick={() => handleClick('1')}>1</button>
              <button className="btn num" onClick={() => handleClick('2')}>2</button>
              <button className="btn num" onClick={() => handleClick('3')}>3</button>
              <button className="btn operator" onClick={() => handleClick('+')}>+</button>
              <button className="btn sci" onClick={() => handleClick('e')}>e</button>

              <button className="btn zero" onClick={() => handleClick('0')}>0</button>
              <button className="btn num" onClick={() => handleClick('.')}>.</button>
              <button className="btn equals" onClick={calculate}>=</button>
            </div>
          </div>

          <div className="history-panel">
            <h3>Calculation History</h3>
            <div className="history-list">
              {history.length === 0 ? (
                <p className="no-history">No history yet.</p>
              ) : (
                history.map((item, index) => (
                  <div key={index} className="history-item">
                    <div className="hist-expr">{item.expr} =</div>
                    <div className="hist-res">{item.res}</div>
                  </div>
                ))
              )}
              <div ref={historyEndRef} />
            </div>
            <button className="btn-clear-hist" onClick={() => setHistory([])}>
              Clear History
            </button>
          </div>
        </div>
      ) : (
        <div className="time-page-layout relative-container">
          <div className="calc-header full-width-header">
            <button className="btn-small" onClick={toggleTheme}>
              {isDark ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button className="btn-floating top-left" onClick={() => setCurrentView('calculator')}>
               ⬅Back
            </button>
          </div>

          <div className="time-cards-container">
            {/* Stopwatch */}
            <div className="time-card stopwatch-card">
              <h2>Stopwatch</h2>
              <div className="time-display">{formatTime(stopwatchTime)}</div>
              <div className="time-controls">
                <button className="btn-time btn-start" onClick={handleSwStart} disabled={isStopwatchRunning}>Start</button>
                <button className="btn-time btn-pause" onClick={handleSwPause} disabled={!isStopwatchRunning}>Pause</button>
                <button className="btn-time btn-reset" onClick={handleSwReset}>Reset</button>
              </div>
            </div>

            {/* Timer */}
            <div className="time-card timer-card">
              <h2>Timer</h2>
              <div className="time-display">{formatTime(timerTime)}</div>
              <div className="timer-input-group">
                <input 
                  type="number" 
                  placeholder="Seconds" 
                  value={timerInput} 
                  onChange={handleTimerInputChange}
                  disabled={isTimerRunning}
                  className="time-input"
                />
              </div>
              <div className="time-controls">
                <button className="btn-time btn-start" onClick={handleTmStart} disabled={isTimerRunning || (!timerInput && timerTime === 0)}>Start</button>
                <button className="btn-time btn-pause" onClick={handleTmPause} disabled={!isTimerRunning}>Pause</button>
                <button className="btn-time btn-reset" onClick={handleTmReset}>Reset</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
