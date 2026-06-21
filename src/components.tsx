import React, { useState } from 'react';
import { SHARE_URL } from './content';

const TOTAL_STEPS = 4;

// Unified shell: dark page + warm glow, a single centered sheet with a thin
// progress bar at the top. One layout for every screen and both devices.
export function Frame({
  progressStep,
  animationKey,
  children,
}: {
  progressStep: number;
  animationKey?: string | number;
  children: React.ReactNode;
}) {
  return (
    <div className="page">
      <div className="page__glow" aria-hidden="true" />
      <div className="shell">
        <div className="sheet">
          <div className="progress">
            <div style={{ width: `${progressStep * 25}%` }} />
          </div>
          <div className="sheet__body">
            <div className="stage__inner" key={animationKey}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StepHeader({ step, title, sub }: { step: number; title: string; sub: string }) {
  return (
    <>
      <div className="step-label">Step {step} of {TOTAL_STEPS}</div>
      <h1 className="headline">{title}</h1>
      <p className="sub">{sub}</p>
    </>
  );
}

export function OptionCard({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" className={`card ${selected ? 'sel' : ''}`} aria-pressed={selected} onClick={onClick}>
      {children}
    </button>
  );
}

export function ChoiceIndicator({ selected }: { selected: boolean }) {
  return (
    <span className={`choice-ind ${selected ? 'on' : ''}`} aria-hidden="true">
      {selected ? '✓' : ''}
    </span>
  );
}

export function PrimaryButton({
  disabled,
  onClick,
  children,
}: {
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button className="primary" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

// Shares the quiz/funnel entry. Native share where available, else copies the
// link with a brief confirmation.
export function ShareButton() {
  const [copied, setCopied] = useState(false);
  const onShare = async () => {
    const data = { title: 'Real Foodie', text: 'Find places worth your time. Take the quiz:', url: SHARE_URL };
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(data);
      } catch {
        /* dismissed */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(SHARE_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <>
      <button type="button" className="btn-secondary" onClick={onShare}>
        Share the quiz
      </button>
      {copied && <p className="copied-note">Link copied</p>}
    </>
  );
}
