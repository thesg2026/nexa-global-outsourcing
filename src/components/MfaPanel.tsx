'use client';
import { useEffect, useState } from 'react';
import { browserClient } from '@/lib/supabase/client';

export default function MfaPanel() {
  const sb = browserClient();
  const [mode, setMode] = useState<'loading' | 'enroll' | 'verify' | 'done'>('loading');
  const [factorId, setFactorId] = useState('');
  const [qr, setQr] = useState('');
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel === 'aal2') { setMode('done'); return; }
      const { data: f } = await sb.auth.mfa.listFactors();
      const verified = f?.totp?.find((x) => x.status === 'verified');
      if (verified) { setFactorId(verified.id); setMode('verify'); return; }
      // Remove abandoned, unverified factors before enrolling a new one.
      for (const x of f?.all ?? []) if (x.status === 'unverified') await sb.auth.mfa.unenroll({ factorId: x.id });
      const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp' });
      if (error || !data) { setMsg(error?.message ?? 'Could not start enrolment.'); return; }
      setFactorId(data.id); setQr(data.totp.qr_code); setSecret(data.totp.secret); setMode('enroll');
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    const ch = await sb.auth.mfa.challenge({ factorId });
    if (ch.error) { setMsg(ch.error.message); return; }
    const v = await sb.auth.mfa.verify({ factorId, challengeId: ch.data.id, code: code.trim() });
    if (v.error) { setMsg('That code is not valid. Try the current code.'); return; }
    window.location.assign('/admin');
  }

  if (mode === 'loading') return <p className="mt-6">Loading…</p>;
  if (mode === 'done') return <p className="card mt-6">This session is verified.</p>;
  return (
    <form onSubmit={verify} className="card mt-6 max-w-md space-y-4">
      {mode === 'enroll' && (
        <>
          <p className="text-sm">Scan this code with an authenticator app, then enter the 6-digit code.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code for your authenticator app" className="h-44 w-44" />
          <p className="break-all text-xs text-ink-soft">Or enter this key manually: {secret}</p>
        </>
      )}
      <div><label className="label" htmlFor="code">6-digit code</label><input id="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" required value={code} onChange={(e) => setCode(e.target.value)} className="input" /></div>
      {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
      <button className="btn-gold">Verify</button>
    </form>
  );
}
