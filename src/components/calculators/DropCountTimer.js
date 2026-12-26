// src/components/calculators/DropCountTimer.js
//
// "Set the drop rate": a countdown for counting drops in the drip chamber while
// adjusting the roller clamp. Shows how many drops should fall in the chosen window
// (15 / 30 / 60 s), runs an HH:MM:SS countdown, then beeps + vibrates when time is up.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Settings, Timer, Play, Pause, RotateCcw, Check, Info, Volume2, VolumeX } from 'lucide-react';

const WINDOWS = [15, 30, 60];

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
    <svg viewBox="0 0 120 130" className="w-full max-w-[120px] h-auto" role="img" aria-label="Animated drip chamber">
      <path d="M48 4 h24 v8 h-24 z" fill="#e2e8f0" /><path d="M52 12 h16 v14 l-4 8 h-8 l-4 -8 z" fill="#e2e8f0" /><rect x="52" y="16" width="16" height="4" fill="#2563eb" />
      <path d="M58 30 h4 v10 l-2 4 l-2 -4 z" fill="#94a3b8" />
      <rect x="30" y="30" width="60" height="90" rx="10" fill="#dbeafe" fillOpacity="0.18" stroke="#bfdbfe" strokeWidth="2.5" />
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
  const pausedRef = useRef({ wall: 0, perf: 0 });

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
      if (phaseRef.current === 'paused') { raf = requestAnimationFrame(loop); return; }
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

  const runTick = () => {
    stopTick();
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

  const start = async () => {
    unlockSound(); // inside the tap, so the alarm is allowed to play at zero
    try { wakeRef.current = await navigator.wakeLock?.request?.('screen'); } catch { wakeRef.current = null; }

    dripT0.current = performance.now(); lastDropRef.current = 0;
    endRef.current = Date.now() + windowSec * 1000;
    setRemaining(windowSec);
    setPhase('running');
    runTick();
  };

  const pause = () => {
    stopTick(); releaseWake();
    pausedRef.current = { wall: Date.now(), perf: performance.now() };
    setPhase('paused');
  };

  const resume = async () => {
    unlockSound();
    try { wakeRef.current = await navigator.wakeLock?.request?.('screen'); } catch { wakeRef.current = null; }
    endRef.current += Date.now() - pausedRef.current.wall;
    dripT0.current += performance.now() - pausedRef.current.perf;
    setPhase('running');
    runTick();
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
  const tooFew = target < 2;
  const dropNo = Math.floor(dripT / secPerDrop) + 1;
  const left = phase === 'running' || phase === 'paused' ? Math.ceil(remaining) : phase === 'done' ? 0 : windowSec;
  const pad = (n) => String(n).padStart(2, '0');
  const parts = [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60];

  const glass = 'rounded-2xl border border-blue-400/40 bg-gradient-to-b from-[#10224a] to-[#0a1633] text-white shadow-[0_0_28px_rgba(37,99,235,0.25)]';

  const n = counted === '' ? null : Number(counted);
  const valid = n !== null && Number.isFinite(n) && n >= 0;
  const tol = Math.max(1, 0.1 * target);
  const gap = valid ? n - target : 0;
  const verdict = !valid ? null : Math.abs(gap) <= tol ? 'ok' : gap > 0 ? 'fast' : 'slow';
  const actualGtt = valid ? (n * 60) / windowSec : 0;
  const actualMl = valid && mlPerHr ? mlPerHr * (n / target) : null;

  return (
    <div className="space-y-4">
      {/* Set the drop rate */}
      <div className={`${glass} p-5`}>
        <div className="flex items-center gap-3 mb-3">
          <Settings className="w-6 h-6 text-blue-400" />
          <h3 className="font-extrabold text-xl">Set the drop rate</h3>
        </div>
        <p className="text-white/80 mb-3">Count drops in the drip chamber for:</p>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Counting window">
          {WINDOWS.map(w => (
            <button
              key={w} type="button" onClick={() => chooseWindow(w)}
              aria-pressed={windowSec === w}
              className={`py-3 rounded-full text-base font-bold border inline-flex items-center justify-center gap-1.5 transition-colors ${
                windowSec === w
                  ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_14px_rgba(59,130,246,0.6)]'
                  : 'bg-transparent text-white border-blue-400/40'}`}
            >{windowSec === w && <Check className="w-4 h-4" />}{w} sec</button>
          ))}
        </div>
      </div>

      {/* Countdown + drip chamber */}
      <div className={`${glass} relative overflow-hidden border-blue-400/70`}>
        <div className="grid grid-cols-[34%_1fr]">
          <div className="flex items-center justify-center bg-gradient-to-br from-[#1d4ed8]/50 to-[#0b1a3d]/60 pt-10 pb-3">
            <DripChamber t={dripT} dropsPerMin={dropsPerMin} active={phase !== 'idle'} />
          </div>
          <div className="px-4 pb-4 pt-12 relative">
            <div className="absolute top-0 left-0 inline-flex items-center gap-2 rounded-br-2xl bg-[#0f2a66] border-b border-r border-blue-400/40 px-4 py-2.5">
              <Timer className="w-5 h-5 text-blue-300" />
              <span className="font-bold text-sm">Drop Rate Countdown</span>
            </div>
            <div role="timer" aria-label={`${left} seconds left`}
              className={`flex items-start justify-center gap-1 ${phase === 'done' ? 'text-green-400 animate-pulse' : 'text-white'}`}>
              {parts.map((v, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="text-4xl sm:text-5xl font-extrabold leading-none pt-0.5">:</span>}
                  <div className="text-center">
                    <div className="text-4xl sm:text-5xl font-extrabold tabular-nums leading-none">{pad(v)}</div>
                    <div className="text-xs text-white/80 mt-1.5">{['Hours', 'Mins', 'Secs'][idx]}</div>
                  </div>
                </React.Fragment>
              ))}
            </div>
            <div className="border-t border-white/20 my-3" />
            <div className="grid grid-cols-2 gap-2">
              {phase === 'running' ? (
                <button type="button" onClick={pause}
                  className="inline-flex items-center justify-center gap-2 py-3 rounded-full bg-blue-600 border border-blue-300/60 font-bold shadow-[0_0_14px_rgba(59,130,246,0.6)]">
                  <Pause className="w-4 h-4" /> Pause
                </button>
              ) : phase === 'paused' ? (
                <button type="button" onClick={resume}
                  className="inline-flex items-center justify-center gap-2 py-3 rounded-full bg-blue-600 border border-blue-300/60 font-bold shadow-[0_0_14px_rgba(59,130,246,0.6)]">
                  <Play className="w-4 h-4" /> Resume
                </button>
              ) : (
                <button type="button" onClick={start}
                  className="inline-flex items-center justify-center gap-2 py-3 rounded-full bg-blue-600 border border-blue-300/60 font-bold shadow-[0_0_14px_rgba(59,130,246,0.6)]">
                  {phase === 'done' ? <><RotateCcw className="w-4 h-4" /> Again</> : <><Play className="w-4 h-4" /> Start</>}
                </button>
              )}
              <button type="button" onClick={() => reset()}
                className="inline-flex items-center justify-center gap-2 py-3 rounded-full border border-blue-300/60 font-bold">
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Target, drop count and checks */}
      <div className={`${glass} p-4 space-y-3`}>
        <div className="flex gap-3 rounded-xl border border-blue-400/30 bg-blue-500/10 px-3 py-2.5 text-sm">
          <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div>
            Target: about <b>{oneDecimal(target)}</b> {target === 1 ? 'drop' : 'drops'} in {windowSec} seconds
            <span className="text-white/70"> (1 drop every {oneDecimal(secPerDrop)} sec)</span>
            {tooFew && <div className="text-amber-300 font-semibold mt-1">Slow rate: use a longer window for a more accurate count.</div>}
            {dropsPerMin > 120 && <div className="text-amber-300 font-semibold mt-1">Very fast: drops nearly run together.</div>}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <div>
            <span className="text-white/70">{phase === 'idle' ? 'Preview at this rate' : 'Match this drip'}: </span>
            <b className="text-lg tabular-nums">{phase === 'idle' ? `${oneDecimal(dropsPerMin)}/min` : <>Drop {dropNo}{phase !== 'done' && <span className="text-white/70 text-sm font-semibold"> of ~{Math.round(target)}</span>}</>}</b>
          </div>
          <button type="button" onClick={toggleTick} aria-pressed={tickOn}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 underline shrink-0">
            {tickOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />} Drop tick {tickOn ? 'on' : 'off'}
          </button>
        </div>

        {phase === 'done' && (
          <div className="rounded-xl border border-blue-400/30 p-3">
            <label className="block text-xs font-semibold text-white/80 mb-1.5">How many drops did you count in {windowSec} sec?</label>
            <input type="number" inputMode="numeric" min="0" value={counted} onChange={e => setCounted(e.target.value)}
              placeholder={`target about ${Math.round(target)}`}
              className="w-full px-4 py-2.5 rounded-full bg-[#0b1a36] border border-blue-400/40 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-400" />
            {verdict === 'ok' && <p className="mt-2 text-sm font-bold text-green-400">Good. The rate is right. Leave the clamp where it is.</p>}
            {verdict === 'fast' && <p className="mt-2 text-sm font-bold text-red-400">Too fast. Close the roller clamp a little, then count again.</p>}
            {verdict === 'slow' && <p className="mt-2 text-sm font-bold text-amber-300">Too slow. Open the roller clamp a little, then count again.</p>}
            {valid && (
              <p className="mt-1 text-xs text-white/70">
                You are running about {oneDecimal(actualGtt)} gtt/min{actualMl !== null && <> (about {oneDecimal(actualMl)} mL/hr)</>}; the target is {oneDecimal(dropsPerMin)} gtt/min.
              </p>
            )}
          </div>
        )}

        <p aria-live="polite" className="text-xs leading-relaxed text-white/70">
          {phase === 'done'
            ? <>Stop counting; the drip keeps running so you can keep comparing. You should have seen about <b>{oneDecimal(target)}</b> drops.</>
            : <>Start the timer, count the drops, then adjust the roller clamp: too many drops, close it; too few, open it.</>}
        </p>

        <button type="button" onClick={testSound}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 underline">
          <Volume2 className="w-4 h-4" /> Test beep
        </button>
        <p className="text-[11px] text-white/60 -mt-2">The beep plays at your phone's media volume. Turn it up, and switch off silent mode if it is on.</p>
      </div>
    </div>
  );
}
