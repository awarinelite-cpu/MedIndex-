import React, { useState } from 'react';
import { createPortal } from 'react-dom';

const FONTS = [
  ['Handwritten', "'Kalam', cursive"],
  ['Clean', "'Inter', sans-serif"],
  ['Easy read', "'Atkinson Hyperlegible', sans-serif"],
  ['Rounded', "'Nunito', sans-serif"],
  ['Classic', "'Lora', serif"],
  ['Friendly', "'Patrick Hand', cursive"],
  ['Notebook', "'Caveat', cursive"],
  ['Comic', "'Comic Neue', cursive"],
  ['Modern', "'Poppins', sans-serif"],
  ['Familiar', "'Roboto', sans-serif"],
  ['Open', "'Open Sans', sans-serif"],
  ['Bookish', "'Merriweather', serif"],
];
const KEY = 'medindex-font';

function read() {
  try { const v = localStorage.getItem(KEY); if (FONTS.some(([n]) => n === v)) return v; } catch (e) { /* storage blocked */ }
  return 'Handwritten';
}
function apply(name) {
  document.documentElement.style.setProperty('--app-font', FONTS.find(([n]) => n === name)[1]);
}
apply(read()); // before first paint of the app

export default function FontSwitcher({ className }) {
  const [font, setFont] = useState(read);
  const [open, setOpen] = useState(false);
  const pick = (name) => {
    apply(name); setFont(name); setOpen(false);
    try { localStorage.setItem(KEY, name); } catch (e) { /* storage blocked */ }
  };
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(o => !o)} aria-label="Change font" aria-expanded={open} title="Change font">
        <span style={{ fontWeight: 700, fontSize: 15 }}>Aa</span>
      </button>
      {open && createPortal(
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 999 }} />
          <div className="font-menu">
            {FONTS.map(([name, family]) => (
              <button key={name} type="button" onClick={() => pick(name)} aria-pressed={font === name} style={{ '--app-font': family }}>
                {name}{font === name ? ' ✓' : ''}
              </button>
            ))}
          </div>
        </>,
        document.body
      )}
    </>
  );
}
