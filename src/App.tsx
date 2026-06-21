import React, { useCallback, useState } from 'react';
import { Frame } from './components';
import { useIdentity, isTestEntryEnabled } from './identity';
import { savePatch } from './api';
import { DevEntryScreen } from './screens/DevEntryScreen';
import { GreetingScreen } from './screens/GreetingScreen';
import { ExpiredScreen } from './screens/ExpiredScreen';
import { Step1, Step2, Step3, Step4, Completion } from './steps';
import type { Answers, ProfilePatch } from './types';

type Screen = 'greeting' | 1 | 2 | 3 | 4 | 'done';

const EMPTY_ANSWERS: Answers = {
  food_philosophy: null,
  worth_it_factors: [],
  discovery_balance: null,
  travel_distance: null,
};

export default function App() {
  const { identity, setIdentity } = useIdentity();
  const [screen, setScreen] = useState<Screen>('greeting');
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);

  const save = useCallback(
    (patch: ProfilePatch) => {
      if (identity) void savePatch(identity, patch);
    },
    [identity],
  );

  // No token identity. In dev (flag on) acquire one via the test entry; in
  // production show the expired-link screen (never the test entry).
  if (!identity) {
    if (isTestEntryEnabled()) {
      return (
        <Frame progressStep={0} animationKey="dev">
          <DevEntryScreen onSubmit={setIdentity} />
        </Frame>
      );
    }
    return (
      <Frame progressStep={0} animationKey="expired">
        <ExpiredScreen />
      </Frame>
    );
  }

  const progressStep = screen === 'greeting' ? 0 : screen === 'done' ? 4 : screen;

  // Step 2 is pick-exactly-two.
  const toggleFactor = (v: string) => {
    setAnswers((a) => {
      const has = a.worth_it_factors.includes(v);
      if (has) return { ...a, worth_it_factors: a.worth_it_factors.filter((f) => f !== v) };
      if (a.worth_it_factors.length >= 2) return a;
      return { ...a, worth_it_factors: [...a.worth_it_factors, v] };
    });
  };

  const renderScreen = () => {
    switch (screen) {
      case 'greeting':
        return <GreetingScreen name={identity.name} onBegin={() => setScreen(1)} />;
      case 1:
        return (
          <Step1
            value={answers.food_philosophy}
            onPick={(v) => setAnswers((a) => ({ ...a, food_philosophy: v }))}
            onContinue={() => {
              if (answers.food_philosophy) save({ food_philosophy: answers.food_philosophy, last_step: 1 });
              setScreen(2);
            }}
          />
        );
      case 2:
        return (
          <Step2
            selected={answers.worth_it_factors}
            onToggle={toggleFactor}
            onContinue={() => {
              save({ worth_it_factors: answers.worth_it_factors, last_step: 2 });
              setScreen(3);
            }}
          />
        );
      case 3:
        return (
          <Step3
            value={answers.discovery_balance}
            onPick={(v) => setAnswers((a) => ({ ...a, discovery_balance: v }))}
            onContinue={() => {
              if (answers.discovery_balance) save({ extra: { discovery_balance: answers.discovery_balance }, last_step: 3 });
              setScreen(4);
            }}
          />
        );
      case 4:
        return (
          <Step4
            value={answers.travel_distance}
            onPick={(v) => setAnswers((a) => ({ ...a, travel_distance: v }))}
            onContinue={() => {
              if (answers.travel_distance) {
                save({
                  travel_distance: answers.travel_distance,
                  last_step: 4,
                  completed_at: new Date().toISOString(),
                });
              }
              setScreen('done');
            }}
          />
        );
      case 'done':
        return <Completion />;
    }
  };

  return (
    <Frame progressStep={progressStep} animationKey={String(screen)}>
      {renderScreen()}
    </Frame>
  );
}
