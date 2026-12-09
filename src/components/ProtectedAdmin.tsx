import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { createClient, type Session } from '@supabase/supabase-js';
import AdminPanel from './AdminPanel';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export default function ProtectedAdmin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    if (!supabase) { setChecking(false); return; }
    let active = true;
    supabase.auth.getSession().then(({ data }) => { if (active) { setSession(data.session); setChecking(false); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => { if (active) setSession(current); });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);
  if (checking) return <main className="min-h-screen bg-[#FAF3E6] px-4 py-10 text-[#3B2F23] dark:bg-[#1E1913] dark:text-[#FAF3E6]"><p className="mx-auto max-w-[460px] text-base">Verificando acceso…</p></main>;
  if (!session) return <Navigate to="/admin/iniciar-sesion" replace />;
  return <AdminPanel />;
}
