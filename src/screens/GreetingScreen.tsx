import React from 'react';
import { PrimaryButton } from '../components';

// Production greeting. Identity (name) comes from the URL token; there are no
// name/email fields here. Copy matches dylo-flow-reference.html.
export function GreetingScreen({ name, onBegin }: { name: string | null; onBegin: () => void }) {
  return (
    <>
      <div className="step-label">Founding member · You're in</div>
      <h1 className="headline headline--lg">
        Let's find the places that feel right for you{name ? `, ${name}` : ''}.
      </h1>
      <p className="sub">
        Four quick questions about what you value in a place. We'll use your answers to choose recommendations that fit
        your taste - not just what's popular. Takes about two minutes.
      </p>
      <PrimaryButton onClick={onBegin}>Begin</PrimaryButton>
    </>
  );
}
