import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, LockKeyhole } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export default function AdminScreen() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setError('El inicio de sesión no está disponible todavía. Inténtalo más tarde.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError) {
        setError('No pudimos iniciar sesión. Revisa tu correo y contraseña e inténtalo de nuevo.');
        return;
      }
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        await supabase.auth.signOut();
        setError('No pudimos verificar la sesión. Inténtalo de nuevo.');
        return;
      }
      const { data: access, error: accessError } = await supabase
        .from('lead_admins')
        .select('user_id')
        .eq('user_id', userData.user.id)
        .maybeSingle();
      if (accessError || !access) {
        await supabase.auth.signOut();
        setError('Esta cuenta no está autorizada para acceder al panel.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch {
      setError('No pudimos verificar la sesión. Comprueba tu conexión e inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF3E6] px-4 py-10 text-[#3B2F23] dark:bg-[#1E1913] dark:text-[#FAF3E6]">
      <div className="mx-auto w-full max-w-[460px]">
        <p className="font-serif text-[13px] font-semibold tracking-[0.14em] text-[#6B5D4C] dark:text-[#C9BBA6]">APRENDICES · Primero Tú</p>
        <section className="mt-5 rounded-[28px] bg-[#FFFDF8] p-6 shadow-[0_14px_34px_-20px_rgba(59,47,35,0.45)] dark:bg-[#2A231A]">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF3E6] text-[#A97E29] dark:bg-[#332C22] dark:text-[#D9B25F]" aria-hidden="true"><LockKeyhole className="h-6 w-6" /></span>
          <h1 className="mt-4 font-serif text-2xl font-bold">Acceso privado</h1>
          <p className="mt-3 text-base leading-relaxed text-[#6B5D4C] dark:text-[#D9CDB8]">Inicia sesión con la cuenta autorizada para administrar los registros.</p>
          <form className="mt-6" onSubmit={handleSubmit}>
            <label htmlFor="admin-email" className="block text-sm font-semibold">Correo</label>
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#E4D8C2] bg-[#FFFDF8] px-4 text-base text-[#3B2F23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3B] dark:border-[#3D3428] dark:bg-[#241E17] dark:text-[#FAF3E6]" />
            <label htmlFor="admin-password" className="mt-5 block text-sm font-semibold">Contraseña</label>
            <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#E4D8C2] bg-[#FFFDF8] px-4 text-base text-[#3B2F23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3B] dark:border-[#3D3428] dark:bg-[#241E17] dark:text-[#FAF3E6]" />
            {error ? <p role="alert" className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-[#8D342A] dark:text-[#E5887C]"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{error}</p> : null}
            <button type="submit" disabled={busy} className="mt-6 flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#3A4230] px-5 text-base font-semibold text-[#FAF3E6] hover:bg-[#2F3627] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3B] focus-visible:ring-offset-2">{busy ? 'Iniciando sesión…' : 'Iniciar sesión'}</button>
          </form>
          <Link to="/" className="mt-5 inline-flex min-h-11 items-center text-base font-semibold text-[#3A4230] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3B] dark:text-[#DCC17C]">Volver al inicio</Link>
        </section>
      </div>
    </main>
  );
}
