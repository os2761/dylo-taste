import React from 'react';
import { ChoiceIndicator, OptionCard, PrimaryButton, ShareButton, StepHeader } from './components';
import { STEP1_OPTIONS, STEP2_OPTIONS, STEP3_OPTIONS, STEP4_OPTIONS, type Option } from './content';

// --- Single-select steps (1, 3, 4) ----------------------------------------
function SingleSelectStep({
  step,
  title,
  sub,
  options,
  value,
  onPick,
  onContinue,
  cta,
}: {
  step: number;
  title: string;
  sub: string;
  options: Option[];
  value: string | null;
  onPick: (v: string) => void;
  onContinue: () => void;
  cta: string;
}) {
  return (
    <>
      <StepHeader step={step} title={title} sub={sub} />
      <div className="cards">
        {options.map((o) => {
          const sel = value === o.v;
          return (
            <OptionCard key={o.v} selected={sel} onClick={() => onPick(o.v)}>
              <div className="choice">
                <div className="choice__text">
                  <div className="t">{o.t}</div>
                  <div className="d">{o.d}</div>
                </div>
                <ChoiceIndicator selected={sel} />
              </div>
            </OptionCard>
          );
        })}
      </div>
      <PrimaryButton disabled={!value} onClick={onContinue}>
        {cta}
      </PrimaryButton>
    </>
  );
}

export function Step1(props: { value: string | null; onPick: (v: string) => void; onContinue: () => void }) {
  return (
    <SingleSelectStep
      step={1}
      title="When you choose a place, how important is what they serve compared with the overall experience?"
      sub="Pick one."
      options={STEP1_OPTIONS}
      cta="Continue"
      {...props}
    />
  );
}

export function Step3(props: { value: string | null; onPick: (v: string) => void; onContinue: () => void }) {
  return (
    <SingleSelectStep
      step={3}
      title="How should we balance fit and discovery?"
      sub="Pick one."
      options={STEP3_OPTIONS}
      cta="Continue"
      {...props}
    />
  );
}

export function Step4(props: { value: string | null; onPick: (v: string) => void; onContinue: () => void }) {
  return (
    <SingleSelectStep
      step={4}
      title="How much effort will you make for the right place?"
      sub="Pick one."
      options={STEP4_OPTIONS}
      cta="Complete profile"
      {...props}
    />
  );
}

// --- Step 2: what makes a place worth your time (pick exactly 2) -----------
export function Step2({
  selected,
  onToggle,
  onContinue,
}: {
  selected: string[];
  onToggle: (v: string) => void;
  onContinue: () => void;
}) {
  const full = selected.length >= 2;
  return (
    <>
      <StepHeader
        step={2}
        title="What makes a place genuinely worth your time?"
        sub={`Choose the two Dylo should prioritize most. (${selected.length}/2)`}
      />
      <div className="cards">
        {STEP2_OPTIONS.map((o) => {
          const sel = selected.includes(o.v);
          const dim = !sel && full;
          return (
            <OptionCard key={o.v} selected={sel} onClick={() => onToggle(o.v)}>
              <div className={`row ${dim ? 'dim' : ''}`}>
                <div className={`ico ${sel ? 'on' : ''}`}>{sel ? '✓' : '○'}</div>
                <div>
                  <div className="t">{o.t}</div>
                  <div className="d">{o.d}</div>
                </div>
              </div>
            </OptionCard>
          );
        })}
      </div>
      <PrimaryButton disabled={selected.length !== 2} onClick={onContinue}>
        Continue
      </PrimaryButton>
    </>
  );
}

// --- Completion ------------------------------------------------------------
export function Completion() {
  return (
    <div className="center">
      <div className="badge">✓ Profile complete</div>
      <h1 className="headline" style={{ fontSize: 28 }}>
        Your first Dylo recommendations are on the way.
      </h1>
      <p className="sub" style={{ margin: '8px auto 24px' }}>
        We'll send places chosen around what you value - each with a reason to go, who it's right for, and what makes it
        worth your time. Some will feel immediately like your kind of place. Others may lead you somewhere you'd never
        have found on your own.
      </p>

      <p className="done-line">Keep an eye on your inbox - your first lands soon.</p>

      <div className="share">
        <p className="share__lead">Know someone else always hunting for places truly worth trying?</p>
        <p className="sub" style={{ margin: '0 auto 18px' }}>
          Share the quiz and compare what Dylo recommends for each of you.
        </p>
        <ShareButton />
      </div>
    </div>
  );
}
