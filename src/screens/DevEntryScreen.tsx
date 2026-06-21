import React, { useState } from 'react';
import { PrimaryButton } from '../components';
import type { Identity } from '../identity';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// DEV-ONLY test entry. Rendered only behind an explicit flag (?test=1 or
// VITE_SHOW_TEST_ENTRY=true) so it never appears in production. Plainly styled
// on purpose: it just acquires an identity locally, then the flow proceeds to
// the real greeting. In production, identity comes from the URL token instead.
export function DevEntryScreen({ onSubmit }: { onSubmit: (identity: Identity) => void }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const valid = EMAIL_RE.test(email.trim());

  return (
    <>
      <div className="step-label">Dev test entry</div>
      <h1 className="headline">Local preview</h1>
      <p className="sub">No token in the URL. Enter a name and email to simulate a tokened visitor.</p>

      <div className="field">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Jamie"
        />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>

      <PrimaryButton
        disabled={!valid}
        onClick={() => onSubmit({ email: email.trim().toLowerCase(), name: name.trim() || null })}
      >
        Continue to greeting
      </PrimaryButton>
    </>
  );
}
