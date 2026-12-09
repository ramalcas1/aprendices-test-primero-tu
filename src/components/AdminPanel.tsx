import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { createClient, type Session } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
type Lead = { id: string; created_at: string; name: string; email: string; whatsapp: string; estacion: string; test_result: string };

export default function AdminPanel() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) { setError('Los datos no están disponibles todavía.'); setLoading(false); return; }
    let active = true;
    async function checkAccess() {
      const { data } = await supabase!.auth.getSession();
      if (!active) return;
      if (!data.session) { navigate('/iniciar-sesion', { replace: true }); setLoading(false); return; }
      setSession(data.session);
      const { data: access, error: accessError } = await supabase!.from('lead_admins').select('user_id').eq('user_id', data.session.user.id).maybeSingle();
      if (!active) return;
      if (accessError || !access) {
        await supabase!.auth.signOut();
        navigate('/iniciar-sesion', { replace: true });
        setLoading(false);
        return;
      }
      const { data: rows, error: queryError } = await supabase!.from('leads').select('id, created_at, name, email, whatsapp, estacion, test_result').order('created_at', { ascending: false });
      if (!active) return;
      if (queryError) setError('No se pudieron cargar los registros. Inténtalo de nuevo más tarde.');
      else setLeads((rows ?? []) as Lead[]);
      setLoading(false);
    }
    void checkAccess();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => {
      if (!current && active) navigate('/iniciar-sesion', { replace: true });
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [navigate]);

  async function signOut() { if (supabase) { await supabase.auth.signOut(); navigate('/iniciar-sesion', { replace: true }); } }
  if (loading) return <main className="min-h-screen bg-[#FAF3E6] px-4 py-10 dark:bg-[#1E1913]"><p className="mx-auto max-w-5xl text-base">Verificando acceso…</p></main>;
  if (!session) return null;

  return <main className="min-h-screen bg-[#FAF3E6] px-4 py-8 text-[#3B2F23] dark:bg-[#1E1913] dark:text-[#FAF3E6]"><div className="mx-auto w-full max-w-5xl"><header className="flex flex-wrap items-center justify-between gap-4"><div><p className="font-serif text-sm font-semibold tracking-[0.14em] text-[#6B5D4C] dark:text-[#C9BBA6]">APRENDICES · Primero Tú</p><h1 className="mt-2 font-serif text-3xl font-bold">Registros recibidos</h1></div><button type="button" onClick={signOut} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#E4D8C2] px-4 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3B] dark:border-[#3D3428]"><LogOut className="h-4 w-4" aria-hidden="true" />Cerrar sesión</button></header>
    {error ? <p role="alert" className="mt-6 rounded-xl border border-[#D98A5F] bg-[#F8E8E3] p-4 text-base text-[#7D3025]">{error}</p> : null}
    {!error && leads.length === 0 ? <section className="mt-8 rounded-3xl bg-[#FFFDF8] p-6 shadow-1 dark:bg-[#2A231A]"><h2 className="font-serif text-xl font-bold">Todavía no hay mensajes para esta cuenta.</h2><p className="mt-2 text-base leading-relaxed text-[#6B5D4C] dark:text-[#D9CDB8]">Cuando se reciban registros, aparecerán aquí.</p></section> : null}
    <div className="mt-6 grid gap-4">{leads.map((lead) => <article key={lead.id} className="rounded-2xl bg-[#FFFDF8] p-5 shadow-1 dark:bg-[#2A231A]"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-serif text-xl font-bold">{lead.name}</h2><p className="mt-1 break-all text-base">{lead.email}</p></div><time className="text-sm text-[#6B5D4C] dark:text-[#D9CDB8]" dateTime={lead.created_at}>{new Date(lead.created_at).toLocaleString('es')}</time></div><p className="mt-3 text-base"><strong>Estación:</strong> {lead.estacion}</p>{lead.whatsapp ? <p className="mt-2 text-base"><strong>WhatsApp:</strong> {lead.whatsapp}</p> : null}<p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-[#6B5D4C] dark:text-[#D9CDB8]">{lead.test_result}</p></article>)}</div>
    <Link to="/" className="mt-6 inline-flex min-h-11 items-center font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3B]">Volver al inicio</Link></div></main>;
}
