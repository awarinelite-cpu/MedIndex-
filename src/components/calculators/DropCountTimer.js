// src/components/calculators/DropCountTimer.js
//
// "Set the drop rate": a countdown for counting drops in the drip chamber while
// adjusting the roller clamp. Shows how many drops should fall in the chosen window
// (15 / 30 / 60 s), runs a countdown ring, then beeps + vibrates when time is up.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Timer, Play, RotateCcw, Square, BellRing, Volume2, VolumeX } from 'lucide-react';

const WINDOWS = [15, 30, 60];
const R = 54;
const CIRC = 2 * Math.PI * R;

const oneDecimal = (n) => Number(n.toFixed(1)).toString();

// A loud, clearly audible alarm (3 beeps, twice) generated in code as a WAV file, so it
// needs no audio asset. It is played through a normal <audio> element, which phones
// allow once it has been "unlocked" by a tap (we do that when Start / Test is pressed).
function makeAlarmWavUrl() {
  const rate = 22050;
  const beep = 0.22, gap = 0.12, pause = 0.45;
  const seq = [];
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < 3; i++) { seq.push(['b', beep]); seq.push(['g', gap]); }
    seq.push(['g', pause]);
  }
  const total = Math.ceil(seq.reduce((a, [, d]) => a + d, 0) * rate);
  const data = new Int16Array(total);
  let pos = 0;
  seq.forEach(([kind, dur]) => {
    const n = Math.floor(dur * rate);
    if (kind === 'b') {
      for (let k = 0; k < n; k++) {
        const t = k / rate;
        const fade = Math.min(1, k / (rate * 0.01), (n - k) / (rate * 0.01)); // no clicks
        const v = Math.sin(2 * Math.PI * 1000 * t) * 0.7 + Math.sin(2 * Math.PI * 2000 * t) * 0.3;
        data[pos + k] = Math.round(v * fade * 0.95 * 32767);
      }
    }
    pos += n;
  });
  const buf = new ArrayBuffer(44 + data.length * 2);
  const dv = new DataView(buf);
  const w = (o, str) => { for (let i = 0; i < str.length; i++) dv.setUint8(o + i, str.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + data.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true);
  dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, data.length * 2, true);
  data.forEach((v, i) => dv.setInt16(44 + i * 2, v, true));
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

// Animated drip chamber: one drop falls every (60 / dropsPerMin) seconds, so it can be
// held beside the real chamber and compared by eye. Timed from the clock, not frames.
function DripChamber({ t, dropsPerMin, active }) {
  const interval = 60 / dropsPerMin;
  const fd = Math.min(0.4, interval * 0.35);          // seconds a drop spends falling
  const k = Math.floor(t / interval);
  const c = t - k * interval;
  const falling = c < fd;
  const fp = falling ? c / fd : 0;
  const sp = falling ? 0 : (c - fd) / (interval - fd); // swell progress 0..1
  const NOZ = 44, FLOOR = 104;
  let drop = null;
  if (falling) {
    drop = { cy: NOZ + 8 + (FLOOR - NOZ - 14) * fp * fp, rx: 5, ry: 6.5 };
  } else {
    const r = 1 + 6 * sp;
    drop = { cy: NOZ + r, rx: r, ry: r };
  }
  const ripple = !falling && c - fd < 0.3 ? (c - fd) / 0.3 : null;
  return (
    <svg viewBox="0 0 120 130" className="w-28 h-32" role="img" aria-label="Animated drip chamber">
      <path d="M52 8 h16 v14 l-4 8 h-8 l-4 -8 z" fill="#cbd5e1" />
      <path d="M58 30 h4 v10 l-2 4 l-2 -4 z" fill="#94a3b8" />
      <rect x="30" y="30" width="60" height="90" rx="10" fill="#eff6ff" stroke="#93c5fd" strokeWidth="2.5" />
      <path d="M31.5 104 Q45 100 60 104 T88.5 104 V110 a8.5 8.5 0 0 1 -8.5 8.5 H40 a8.5 8.5 0 0 1 -8.5 -8.5 z" fill="#60a5fa" opacity="0.85" />
      {ripple !== null && (
        <ellipse cx="60" cy="104" rx={4 + 18 * ripple} ry={1 + 2 * ripple} fill="none" stroke="#bfdbfe" strokeWidth="1.5" opacity={1 - ripple} />
      )}
      <ellipse cx="60" cy={drop.cy} rx={drop.rx} ry={drop.ry} fill="#3b82f6" opacity={active ? 1 : 0.8} />
    </svg>
  );
}

export default function DropCountTimer({ dropsPerMin, mlPerHr }) {
  const [windowSec, setWindowSec] = useState(15);
  const [phase, setPhase] = useState('idle');      // idle | running | done
  const [remaining, setRemaining] = useState(15);  // seconds, fractional while running
  const endRef = useRef(0);
  const tickRef = useRef(null);
  const audioRef = useRef(null);
  const wakeRef = useRef(null);
  const alarmRef = useRef(null);   // <audio> element holding the alarm
  const alarmUrlRef = useRef(null);
  const dripT0 = useRef(performance.now());   // drip clock origin
  const [dripT, setDripT] = useState(0);      // seconds since the drip clock started
  const [counted, setCounted] = useState('');   // drops the nurse counted
  const [tickOn, setTickOn] = useState(false);
  const tickOnRef = useRef(false);
  const phaseRef = useRef('idle');
  const lastDropRef = useRef(0);

  const releaseWake = useCallback(() => {
    try { wakeRef.current?.release?.(); } catch { /* ignore */ }
    wakeRef.current = null;
  }, []);

  const stopTick = useCallback(() => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }, []);

  // Call from a tap: creates the alarm and plays it silently once so the browser
  // lets us play it later without another tap (needed on phones).
  const unlockSound = useCallback(() => {
    try {
      if (!alarmRef.current) {
        alarmUrlRef.current = makeAlarmWavUrl();
        const el = new Audio(alarmUrlRef.current);
        el.preload = 'auto';
        alarmRef.current = el;
      }
      const el = alarmRef.current;
      el.muted = true;
      const pr = el.play();
      const done = () => { try { el.pause(); el.currentTime = 0; el.muted = false; } catch { /* ignore */ } };
      if (pr && pr.then) pr.then(done).catch(() => { el.muted = false; }); else done();
    } catch { /* ignore */ }
    try {
      if (!audioRef.current) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioRef.current = new AC();
      }
      audioRef.current?.resume?.();
    } catch { /* ignore */ }
  }, []);

  // Fallback beep made with the Web Audio API, used only if the <audio> alarm is blocked.
  const webAudioBeep = useCallback(() => {
    try {
      const ctx = audioRef.current;
      if (!ctx) return;
      [0, 0.28, 0.56].forEach((t) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 1000;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + t);
        gain.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.22);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + t); osc.stop(ctx.currentTime + t + 0.25);
      });
    } catch { /* ignore */ }
  }, []);

  const playAlarm = useCallback(() => {
    const el = alarmRef.current;
    if (el) {
      try {
        el.muted = false; el.volume = 1; el.currentTime = 0;
        const pr = el.play();
        if (pr && pr.catch) pr.catch(() => webAudioBeep());
        return;
      } catch { /* fall through */ }
    }
    webAudioBeep();
  }, [webAudioBeep]);

  const alertDone = useCallback(() => {
    try { navigator.vibrate?.([300, 120, 300, 120, 500]); } catch { /* ignore */ }
    playAlarm();
  }, [playAlarm]);

  const testSound = () => { unlockSound(); setTimeout(() => { playAlarm(); try { navigator.vibrate?.(200); } catch { /* ignore */ } }, 150); };

  const dropTick = useCallback(() => {
    try {
      const ctx = audioRef.current;
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = 1400;
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.07);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { tickOnRef.current = tickOn; }, [tickOn]);

  // Drip animation clock (runs as a gentle preview when idle).
  useEffect(() => {
    let raf;
    const loop = () => {
      const t = (performance.now() - dripT0.current) / 1000;
      setDripT(t);
      const n = Math.floor(t / (60 / dropsPerMin));
      if (n !== lastDropRef.current) {
        lastDropRef.current = n;
        if (tickOnRef.current && phaseRef.current !== 'idle') dropTick();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [dropsPerMin, dropTick]);

  const toggleTick = () => { unlockSound(); setTickOn(v => !v); };

  const reset = useCallback((sec) => {
    stopTick(); releaseWake();
    dripT0.current = performance.now(); lastDropRef.current = 0;
    setCounted('');
    setPhase('idle');
    setRemaining(sec ?? windowSec);
  }, [stopTick, releaseWake, windowSec]);

  const start = async () => {
    unlockSound(); // inside the tap, so the alarm is allowed to play at zero
    try { wakeRef.current = await navigator.wakeLock?.request?.('screen'); } catch { wakeRef.current = null; }

    stopTick();
    dripT0.current = performance.now(); lastDropRef.current = 0;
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
    try { alarmRef.current?.pause?.(); } catch { /* ignore */ }
    if (alarmUrlRef.current) URL.revokeObjectURL(alarmUrlRef.current);
  }, []);

  const target = (dropsPerMin * windowSec) / 60;
  const secPerDrop = 60 / dropsPerMin;
  const shown = phase === 'running' ? Math.ceil(remaining) : phase === 'done' ? 0 : windowSec;
  const fraction = phase === 'idle' ? 1 : Math.max(0, remaining / windowSec);
  const tooFew = target < 2;
  const dropNo = Math.floor(dripT / secPerDrop) + 1;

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
        <div className={`relative w-40 h-40 ${phase === 'done' ? 'animate-pulse' : ''}`} role="timer" aria-label={`${shown} seconds left`}>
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

      <div className="flex items-center justify-center gap-4 mb-3 rounded-xl bg-primary-50/50 border border-drug-border py-2">
        <DripChamber t={dripT} dropsPerMin={dropsPerMin} active={phase !== 'idle'} />
        <div className="text-sm">
          <div className="text-xs text-drug-muted">{phase === 'idle' ? 'Preview at this rate' : 'Match this drip'}</div>
          <div className="text-2xl font-extrabold tabular-nums">
            {phase === 'idle' ? `${oneDecimal(dropsPerMin)}/min` : <>Drop {dropNo}{phase === 'running' && <span className="text-sm font-semibold text-drug-muted"> of ~{Math.round(target)}</span>}</>}
          </div>
          <div className="text-xs text-drug-muted">1 drop every {oneDecimal(secPerDrop)} sec</div>
          {dropsPerMin > 120 && <div className="text-xs text-amber-600 font-semibold">Very fast: drops nearly run together.</div>}
          <button type="button" onClick={toggleTick} aria-pressed={tickOn}
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary-600 underline">
            {tickOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />} Drop tick {tickOn ? 'on' : 'off'}
          </button>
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


      {phase === 'done' && (() => {
        const n = counted === '' ? null : Number(counted);
        const valid = n !== null && Number.isFinite(n) && n >= 0;
        const tol = Math.max(1, 0.1 * target);
        const gap = valid ? n - target : 0;
        const verdict = !valid ? null : Math.abs(gap) <= tol ? 'ok' : gap > 0 ? 'fast' : 'slow';
        const actualGtt = valid ? (n * 60) / windowSec : 0;
        const actualMl = valid && mlPerHr ? mlPerHr * (n / target) : null;
        return (
          <div className="mt-3 rounded-xl border border-drug-border p-3">
            <label className="block text-xs font-semibold text-drug-muted mb-1">How many drops did you count in {windowSec} sec?</label>
            <input type="number" inputMode="numeric" min="0" value={counted} onChange={e => setCounted(e.target.value)}
              placeholder={`target about ${Math.round(target)}`}
              className="w-full px-3 py-2.5 border border-drug-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400" />
            {verdict === 'ok' && <p className="mt-2 text-sm font-bold text-green-700">Good. The rate is right. Leave the clamp where it is.</p>}
            {verdict === 'fast' && <p className="mt-2 text-sm font-bold text-red-600">Too fast. Close the roller clamp a little, then count again.</p>}
            {verdict === 'slow' && <p className="mt-2 text-sm font-bold text-amber-600">Too slow. Open the roller clamp a little, then count again.</p>}
            {valid && (
              <p className="mt-1 text-xs text-drug-muted">
                You are running about {oneDecimal(actualGtt)} gtt/min{actualMl !== null && <> (about {oneDecimal(actualMl)} mL/hr)</>}; the target is {oneDecimal(dropsPerMin)} gtt/min.
              </p>
            )}
          </div>
        );
      })()}

      <button type="button" onClick={testSound}
        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 underline">
        <Volume2 className="w-4 h-4" /> Test beep
      </button>
      <p className="text-[11px] text-drug-muted mt-1">The beep plays at your phone's media volume. Turn it up, and switch off silent mode if it is on.</p>

      <div aria-live="polite" className="mt-3 text-xs leading-relaxed text-drug-muted">
        {phase === 'done'
          ? <>Stop counting; the drip keeps running so you can keep comparing. You should have seen about <b>{oneDecimal(target)}</b> drops. More? Close the clamp a little. Fewer? Open it a little, then count again.</>
          : <>Start the timer, count the drops, then adjust the roller clamp: too many drops, close it; too few, open it. Repeat until the count matches.</>}
      </div>
    </div>
  );
}
