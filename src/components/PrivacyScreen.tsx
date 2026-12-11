import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

const SHELL = 'min-h-screen bg-[#FAF3E6] px-4 py-10 text-[#3B2F23] dark:bg-[#1E1913] dark:text-[#FAF3E6]';
const CARD =
  'mt-4 rounded-[28px] bg-[#FFFDF8] p-6 shadow-[0_14px_34px_-20px_rgba(59,47,35,0.45)] dark:bg-[#2A231A]';
const MUTED = 'text-[#6B5D4C] dark:text-[#D9CDB8]';
const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF3E6] dark:focus-visible:ring-offset-[#1E1913]';

/**
 * Política de Privacidad: la página que enlaza la casilla de consentimiento del formulario.
 * Es un texto genérico de la marca: no sustituye la revisión de un asesor legal.
 */
export default function PrivacyScreen() {
  return (
    <main className={SHELL}>
      <div className="mx-auto w-full max-w-[460px] pb-10 lg:max-w-4xl">
        <p className="font-serif text-[13px] font-semibold tracking-[0.14em] text-[#6B5D4C] dark:text-[#C9BBA6]">
          APRENDICES · Primero Tú
        </p>

        <section className={`${CARD} lg:p-10`}>
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF3E6] text-[#A97E29] dark:bg-[#332C22] dark:text-[#D9B25F]"
          >
            <ShieldCheck className="h-6 w-6" strokeWidth={1.75} />
          </span>

          <h1 className="mt-4 font-serif text-2xl leading-snug font-bold">Política de Privacidad</h1>

          <p className={`mt-4 text-base leading-relaxed ${MUTED}`}>
            En «Aprendices · Primero Tú» cuidamos tus datos con el mismo cuidado con el que te invitamos a
            cuidarte. Aquí te contamos, sin vueltas, qué hacemos con ellos.
          </p>

          <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
            <section className="space-y-4">
              <section className="rounded-2xl bg-[#FAF3E6] p-5 dark:bg-[#241E17]">
                <h2 className="font-serif text-xl leading-snug font-bold">Qué datos recogemos</h2>
          <p className={`mt-3 text-base leading-relaxed ${MUTED}`}>
            Solo los que tú escribes en el formulario del test: tu nombre, tu correo electrónico y, si decides
            dejarlo, tu número de WhatsApp, junto con la estación que te correspondió en el test.
          </p>

              </section>
              <section className="rounded-2xl bg-[#FAF3E6] p-5 dark:bg-[#241E17]">
                <h2 className="font-serif text-xl leading-snug font-bold">Para qué los usamos</h2>
          <p className={`mt-3 text-base leading-relaxed ${MUTED}`}>
            Para enviarte tu resultado, el audio de tu estación y contenido de Primero Tú. Si diste tu
            consentimiento, también para enviarte correos promocionales.
          </p>

              </section>
              <section className="rounded-2xl bg-[#FAF3E6] p-5 dark:bg-[#241E17]">
                <h2 className="font-serif text-xl leading-snug font-bold">Con quién los compartimos</h2>
          <p className={`mt-3 text-base leading-relaxed ${MUTED}`}>
            Con nadie. No vendemos ni cedemos tus datos a terceros.
          </p>

              </section>
              <section className="rounded-2xl bg-[#FAF3E6] p-5 dark:bg-[#241E17]">
                <h2 className="font-serif text-xl leading-snug font-bold">Tus derechos</h2>
          <p className={`mt-3 text-base leading-relaxed ${MUTED}`}>
            Puedes darte de baja de nuestros correos cuando quieras escribiendo «BAJA» a tuobog@gmail.com. A esa
            misma dirección puedes escribir para acceder, corregir o eliminar tus datos.
          </p>
              </section>
            </section>
            <section className="space-y-4">
              <section className="rounded-2xl bg-[#FAF3E6] p-5 dark:bg-[#241E17]">
                <h2 className="font-serif text-xl leading-snug font-bold">Cómo protegemos la información</h2>
          <p className={`mt-3 text-base leading-relaxed ${MUTED}`}>
            Usamos los datos únicamente para gestionar tu resultado, enviarte el audio y atender tus solicitudes. Puedes pedir su consulta, corrección o eliminación escribiendo a tuobog@gmail.com.
          </p>
              </section>
            </section>
          </div>

          <div className="mt-10 border-t border-[#E4D8C2] pt-5 text-sm leading-relaxed dark:border-[#3D3428]">
            <p className="font-semibold">tuobog-Aprendices</p>
            <p className={MUTED}>Contacto: tuobog@gmail.com</p>
          </div>

          <Link
            to="/"
            className={`${FOCUS} mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#E4D8C2] px-5 text-base font-semibold text-[#3B2F23] transition duration-150 ease-out hover:bg-[#FAF3E6] active:scale-[0.97] motion-reduce:transition-none dark:border-[#3D3428] dark:text-[#FAF3E6] dark:hover:bg-[#241E17]`}
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            Volver al inicio
          </Link>
        </section>
      </div>
    </main>
  );
}
