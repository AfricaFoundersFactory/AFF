"use client";

import { useState, type CSSProperties } from "react";
import { typo } from "@/lib/site/typography";

/** What the founders keep after raising `raised` on a company worth `value` before the money comes in. */
export const foundersShare = (raised: number, value: number) => Math.round((100 * value) / (value + raised));

const RADIUS = 75;
const TURN = 2 * Math.PI * RADIUS;

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void }) {
  const text = typo(`${value} millions F`);
  return (
    <label className="curseur">
      <span>{label}</span>
      <output>{text}</output>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
        style={{ "--p": `${(100 * (value - min)) / (max - min)}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function Dilution() {
  const [raised, setRaised] = useState(60);
  const [value, setValue] = useState(300);
  const share = foundersShare(raised, value);
  return (
    <div className="part">
      <div>
        <Slider label="Tu lèves" value={raised} min={10} max={200} step={5} onChange={setRaised} />
        <Slider label="Ta société vaut, avant cet argent" value={value} min={50} max={800} step={10} onChange={setValue} />
      </div>
      <div className="rond">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r={RADIUS} fill="none" stroke="#FBC95B" strokeWidth="34" />
          <circle cx="100" cy="100" r={RADIUS} fill="none" stroke="#8C1747" strokeWidth="34" strokeDasharray={`${(share / 100) * TURN} ${TURN}`} transform="rotate(-90 100 100)" />
        </svg>
        <p aria-live="polite">
          <b>{typo(`${share} %`)}</b>
          pour les fondateurs
          <span>{typo(`${100 - share} % pour les investisseurs`)}</span>
        </p>
      </div>
    </div>
  );
}
