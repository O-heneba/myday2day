import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, ListTodo, Sparkles } from 'lucide-react';
import { Brand } from './brand';

export function AuthScreen() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); void supabase.auth.getSession().then(({ data }) => { if (data.session) void navigate({ to: '/dashboard', replace: true }); }); }, [navigate]);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setNotice('');
    if (!email.trim() || !password) { setError('Please enter your email and password.'); return; }
    if (mode === 'signup' && password.length < 8) { setError('Choose a password with at least 8 characters.'); return; }
    setBusy(true);
    try {
      const result = mode === 'login' ? await supabase.auth.signInWithPassword({ email: email.trim(), password }) : await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin + '/auth' } });
      if (result.error) {
        setError(result.error.message.includes('Invalid login') ? 'That email or password isn’t right. Please try again.' : result.error.message.includes('already') ? 'An account already exists with this email. Please sign in.' : result.error.message);
      } else if (result.data.session) { await navigate({ to: '/dashboard', replace: true }); }
      else if (result.data.user?.identities?.length === 0) { setError('An account already exists with this email. Please sign in.'); }
      else { setNotice('Check your email to confirm your account, then come back to sign in.'); }
    } catch { setError('We couldn’t connect. Please try again.'); }
    finally { setBusy(false); }
  }
  return <div className="auth-page">
    <header className="auth-header"><Brand/><span className="header-note">A little clarity. Every day.</span></header>
    <main className="auth-main">
      <section className="auth-story">
        <div className="eyebrow"><span/> LESS NOISE, MORE FOCUS</div>
        <h1>A clear mind starts<br/>with a <em>simple list.</em></h1>
        <p className="story-description">Make room for what matters. Gather your to-dos,<br className="desktop-break"/> take them one at a time, and enjoy the little wins.</p>
        <div className="list-illustration" aria-label="Example to-do list">
          <span className="floating-spark"><Sparkles size={23}/></span>
          <div className="example-heading"><span className="example-icon"><ListTodo size={21}/></span><div><strong>A little progress</strong><span>One thing at a time</span></div><span className="example-dots">···</span></div>
          <div className="example-task finished"><span><Check size={15}/></span>Make a little time for yourself</div>
          <div className="example-task finished"><span><Check size={15}/></span>Turn a big idea into a small step</div>
          <div className="example-task"><span/>Do something that moves you forward</div>
          <div className="example-progress"><span><i/></span><small>2 of 3 done. Looking good.</small></div>
          <div className="little-win"><span>✓</span> Small steps, big things.</div>
        </div>
        <div className="story-benefits"><span><Check size={15}/>Your lists, your space</span><span><Check size={15}/>Always in sync</span><span><Check size={15}/>Refreshingly simple</span></div>
      </section>
      <section className="auth-panel">
        <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => {setMode('login');setError('');setNotice('');}}>Sign in</button><button className={mode === 'signup' ? 'active' : ''} onClick={() => {setMode('signup');setError('');setNotice('');}}>Create account</button></div>
        <div className="auth-form-content"><span className="welcome-icon">{mode === 'login' ? <ListTodo size={23}/> : <Sparkles size={23}/>}</span><h2>{mode === 'login' ? 'Welcome back.' : 'Make space for more.'}</h2><p>{mode === 'login' ? 'Your next small win is waiting for you.' : 'A fresh start, one simple list at a time.'}</p>
        <form onSubmit={submit} noValidate>
          <label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required/>
          <label htmlFor="password">Password</label><div className="password-field"><input id="password" type={show ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={mode === 'login' ? 'Enter your password' : 'At least 8 characters'} value={password} onChange={e => setPassword(e.target.value)} required/><button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
          {error && <div className="form-error" role="alert">{error}</div>}{notice && <div className="form-notice" role="status">{notice}</div>}
          <button className="primary-button auth-submit" disabled={busy || !ready}>{busy ? 'Just a moment…' : mode === 'login' ? 'Sign in' : 'Create account'}<ArrowRight size={18}/></button>
        </form>
        <p className="switch-copy">{mode === 'login' ? 'New here?' : 'Already have an account?'} <button onClick={() => {setMode(mode === 'login' ? 'signup' : 'login');setError('');setNotice('');}}>{mode === 'login' ? 'Create an account' : 'Sign in instead'}<ArrowRight size={13}/></button></p>
        <div className="private-note"><LockKeyhole size={14}/> A private space for your everyday plans.</div></div>
      </section>
    </main>
    <footer className="auth-footer"><span>Thoughtfully simple. Simply yours.</span><span>Made for a more intentional day <span className="footer-flower">✳</span></span></footer>
  </div>;
}