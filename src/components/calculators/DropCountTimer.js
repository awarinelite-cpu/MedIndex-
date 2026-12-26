// src/components/calculators/DropCountTimer.js
//
// "Set the drop rate": a countdown for counting drops in the drip chamber while
// adjusting the roller clamp. Shows how many drops should fall in the chosen window
// (15 / 30 / 60 s), runs a countdown ring, then beeps + vibrates when time is up.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Timer, Play, RotateCcw, Square, BellRing } from 'lucide-react';

const WINDOWS = [15, 30, 60];
const R = 54;
const CIRC = 2 * Math.PI * R;

const oneDecimal = (n) => Number(n.toFixed(1)).toString();

export default function DropCountTimer({ dropsPerMin }) {
  const [windowSec, setWindowSec] = useState(15);
  const [phase, setPhase] = useState('idle');      // idle | running | done
  const [remaining, setRemaining] = useState(15);  // seconds, fractional while running
  const endRef = useRef(0);
  const tickRef = useRef(null);
  const audioRef = useRef(null);
  const wakeRef = useRef(null);

  const releaseWake = useCallback(() => {
    try { wakeRef.current?.release?.(); } catch { /* ignore */ }
    wakeRef.current = null;
  }, []);

  const stopTick = useCallback(() => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }, []);

  const alertDone = useCallback(() => {
    try { navigator.vibrate?.([300, 120, 300, 120, 500]); } catch { /* ignore */ }
    try {
      const ctx = audioRef.current;
      if (ctx) {
        [0, 0.28, 0.56].forEach((t) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 880;
          gain.gain.setValueAtTime(0.0001, ctx.currentTime + t);
          gain.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.22);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(ctx.currentTime + t); osc.stop(ctx.currentTime + t + 0.25);
        });
      }
    } catch { /* sound is a nice-to-have */ }
  }, []);

  const reset = useCallback((sec) => {
    stopTick(); releaseWake();
    setPhase('idle');
    setRemaining(sec ?? windowSec);
  }, [stopTick, releaseWake, windowSec]);

  const start = async () => {
    // Created inside the tap so the browser lets it make sound later.
    try {
      if (!audioRef.current) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioRef.current = new AC();
      }
      audioRef.current?.resume?.();
    } catch { /* ignore */ }
    try { wakeRef.current = await navigator.wakeLock?.request?.('screen'); } catch { wakeRef.current = null; }

    stopTick();
    endRef.current = Date.now() + windowSec * 1000;
    setRemaining(windowSec);
    setPhase('running');
    tickRef.current = setInterval(() => {
      const left = (endRef.current - Date.now()) / 1000;
      if (left <= 0) {
        stopTick(); releaseWake();
        setRemaining(0); setPhase('done');
        alertDone();
      } else {
        setRemaining(left);
      }
    }, 100);
  };

  const chooseWindow = (sec) => { setWindowSec(sec); reset(sec); };

  // A different drip rate means any running count is out of date.
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dropsPerMin]);
  // Clean up on leaving the page.
  useEffect(() => () => {
    if (tickRef.current) clearInterval(tickRef.current);
    try { wakeRef.current?.release?.(); } catch { /* ignore */ }
    try { audioRef.current?.close?.(); } catch { /* ignore */ }
  }, []);

  const target = (dropsPerMin * windowSec) / 60;
  const secPerDrop = 60 / dropsPerMin;
  const shown = phase === 'running' ? Math.ceil(remaining) : phase === 'done' ? 0 : windowSec;
  const fraction = phase === 'idle' ? 1 : Math.max(0, remaining / windowSec);
  const tooFew = target < 2;

  return (
    <div className="bg-white border border-drug-border rounded-xl p-5 h-fit text-drug-text">
      <div className="flex items-center gap-2 mb-3">
        <Timer className="w-5 h-5 text-primary-600" />
        <h3 className="font-bold text-lg">Set the drop rate</h3>
      </div>

      <p className="text-xs text-drug-muted mb-2">Count drops in the drip chamber for:</p>
      <div className="grid grid-cols-3 gap-2 mb-4" role="group" aria-label="Counting window">
        {WINDOWS.map(w => (
          <button
            key={w} type="button" onClick={() => chooseWindow(w)}
            aria-pressed={windowSec === w}
            className={`py-2 rounded-lg text-sm font-bold border transition-colors ${
              windowSec === w
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-drug-text border-drug-border'}`}
          >{w} sec</button>
        ))}
      </div>

      <div className="text-center mb-3">
        <div className="text-xs text-drug-muted">Target</div>
        <div className="text-xl font-extrabold">
          about {oneDecimal(target)} {target === 1 ? 'drop' : 'drops'} <span className="text-sm font-semibold text-drug-muted">in {windowSec} seconds</span>
        </div>
        <div className="text-xs text-drug-muted">1 drop about every {oneDecimal(secPerDrop)} sec</div>
        {tooFew && (
          <div className="text-xs text-amber-600 font-semibold mt-1">Slow rate: use a longer window for a more accurate count.</div>
        )}
      </div>

      <div className="flex justify-center mb-3">
        <div className="relative w-40 h-40" role="timer" aria-label={`${shown} seconds left`}>
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            <circle cx="60" cy="60" r={R} fill="none" stroke="currentColor" strokeWidth="9" className="text-primary-100" />
            <circle
              cx="60" cy="60" r={R} fill="none" strokeWidth="9" strokeLinecap="round"
              stroke={phase === 'done' ? '#16a34a' : '#2563eb'}
              strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - fraction)}
              style={{ transition: 'stroke-dashoffset 0.1s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {phase === 'done' ? (
              <><BellRing className="w-7 h-7 text-green-600" /><span className="text-sm font-bold text-green-700">Time!</span></>
            ) : (
              <><span className="text-4xl font-extrabold tabular-nums">{shown}</span><span className="text-xs text-drug-muted">seconds</span></>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {phase === 'running' ? (
          <button type="button" onClick={() => reset()}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600 text-white font-bold">
            <Square className="w-4 h-4" /> Stop
          </button>
        ) : (
          <button type="button" onClick={start}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-primary-600 text-white font-bold">
            {phase === 'done' ? <><RotateCcw className="w-4 h-4" /> Count again</> : <><Play className="w-4 h-4" /> Start</>}
          </button>
        )}
        {phase !== 'idle' && phase !== 'running' && (
          <button type="button" onClick={() => reset()}
            className="px-4 py-3 rounded-xl border border-drug-border font-semibold text-drug-muted">Reset</button>
        )}
      </div>

      <div aria-live="polite" className="mt-3 text-xs leading-relaxed text-drug-muted">
        {phase === 'done'
          ? <>Stop counting. You should have seen about <b>{oneDecimal(target)}</b> drops. More? Close the clamp a little. Fewer? Open it a little, then count again.</>
          : <>Start the timer, count the drops, then adjust the roller clamp: too many drops, close it; too few, open it. Repeat until the count matches.</>}
      </div>
    </div>
  );
}
