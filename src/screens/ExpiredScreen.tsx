import React from 'react';

// Shown in production when the URL carries no valid token.
export function ExpiredScreen() {
  return (
    <div className="center">
      <h1 className="headline">This link has expired.</h1>
      <p className="sub" style={{ marginBottom: 0 }}>
        Your taste profile link is no longer valid. Check your inbox for the latest email from Dylo, or reply to it and
        we'll send a fresh one.
      </p>
    </div>
  );
}
