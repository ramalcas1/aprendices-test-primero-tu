import { useMemo, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ExternalLink, MessageCircle, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { sendLead, type LeadInput } from '../lib/leads';

// Cada estación lleva su propia frase ancla cuando corresponde y la ilustración de su capítulo.
const ESTACIONES: Record<
  string,
  { titulo: string; texto: string; frase_ancla?: string; imagen?: { src: string; alt: string } }
> = {
  nino_interior: {
    titulo: 'Estación 1 · Sanación del Niño Interior',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/e4f3b6301a3aec50f91f40386689bd83d8e20d4673aa06c6d16335ec26b520a0.jpg',
      alt: 'Acuarela de la Estación 1 · Sanación del Niño Interior',
    },
    texto:
      'Cuando tus hijos se desbordan, algo muy antiguo se activa en ti: el niño que fuiste, que quizás no tuvo quién lo acompañara. Sanar esa parte de ti es el primer paso para responder desde el adulto que eres, y no desde la herida que cargas.',
  },
  emociones: {
    titulo: 'Estación 2 · Comprendiendo las Emociones',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/e7d801c5bb1dde9e5b825b6164c07f12f999c3088ad64ab659af87d84dd5e7fe.jpg',
      alt: 'Acuarela de la Estación 2 · Comprendiendo las Emociones',
    },
    texto:
      'Tus emociones se acumulan como agua sin salida, hasta desbordarse en el peor momento. Aprender a nombrarlas, validarlas y soltarlas a tiempo te ayuda a acompañar mejor las de tus hijos.',
  },
  heridas: {
    titulo: 'Estación 3 · Recordando las Heridas',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/9e3a4e336a46b1660ccc639cc9ff90c24db1ee647b619ebeeebc81c7c3c93693.jpg',
      alt: 'Acuarela de la Estación 3 · Recordando las Heridas',
    },
    texto:
      'Hay heridas del pasado que siguen influyendo en cómo reaccionas hoy. Reconocerlas es el primer paso para soltar un peso que ya no te corresponde cargar, y evitar que tus hijos hereden las mismas cicatrices.',
  },
  proceso: {
    titulo: 'Estación 4 · Confiando en el Proceso de la Vida',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/767aff04671d33767b755b5456d8e098ba0ca3d451bdde6b3ff61c91440cf5d6.jpg',
      alt: 'Acuarela de la Estación 4 · Confiando en el Proceso de la Vida',
    },
    texto:
      'Vives aferrado/a a que las cosas salgan de forma específica, y eso trae angustia. La crianza no se controla: se acompaña. Soltar el control excesivo te permite respirar y confiar.',
  },
  abundancia: {
    titulo: 'Estación 5 · Creando un Espacio de Abundancia',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/4f387d8ab39f4bf89c290aca5787a6744bb256b887804141cf406b689a823bca.jpg',
      alt: 'Acuarela de una persona adulta y un niño observando juntos una suculenta en una maceta',
    },
    texto:
      'Tienes más recursos internos de los que crees, pero el ruido diario no te deja verlos. Crear espacio físico, emocional y mental es criar desde la abundancia, no desde la carencia.',
  },
  bendiciones: {
    titulo: 'Estación 6 · Reconociendo las Bendiciones Ocultas',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/42f47093582f22df758e382afea7cc58200e76917010da11e133cab66ef704a2.jpg',
      alt: 'Acuarela de una persona adulta que abraza a un niño frente a un horizonte al atardecer',
    },
    texto:
      'Ya tienes una mirada capaz de encontrar aprendizaje incluso en lo difícil. El siguiente paso es sostener esa mirada también en los días más duros.',
  },
  intuicion: {
    titulo: 'Estación 7 · El Poder de la Intuición',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/ca60914147e23545d27cbded5db7efbb40d91ac08cdcfd149f8fdb2087fe5ecd.jpg',
      alt: 'Acuarela simbólica de una figura con una mano sobre el pecho y trazos dorados que irradian',
    },
    texto:
      'Tienes una intuición que empieza a hablarte, pero todavía dudas de ella. Aprender a escucharla te permitirá criar con más presencia y menos ansiedad por la perfección.',
  },
  compasion: {
    titulo: 'Estación 8 · Cultivando la Compasión Hacia Uno Mismo',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/7370a05ee4104c4b6433a7586159a21a0149566e27ea22876d1328a7988dc40f.jpg',
      alt: 'Acuarela de una persona adulta que abraza con ternura a un niño al atardecer',
    },
    texto:
      'Eres mucho más duro/a contigo mismo/a de lo que serías con otra persona en tu misma situación. Tratarte con la compasión que le das a tus hijos es el cambio más urgente que necesitas hoy.',
  },
  presente: {
    titulo: 'Estación 9 · Conectando con el Momento Presente',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/3adc7a4a757ef7fd3e8e1ea66d471e004b23487e8f02ddca851d3af90e784df1.jpg',
      alt: 'Acuarela de un niño que observa una mariposa mientras una persona adulta lo acompaña en un sendero',
    },
    texto:
      'Vives entre el pasado y la preocupación por el futuro, y eso te roba los pequeños momentos presentes con tus hijos. Volver al aquí y ahora puede devolverte la paz que sientes que te falta.',
  },
  futuro: {
    titulo: 'Estación 10 · Tú y Yo del Futuro',
    frase_ancla: 'Cada día me parezco un poco más a quien quiero ser.',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/49f5b5341c285fc76e5ce6a8fcc82dce9f5ebe854400e08ad809109b7b03027e.jpg',
      alt: 'Ilustración en acuarela que acompaña la Estación 10 · Tú y Yo del Futuro',
    },
    texto:
      'Imaginar con detalle a la persona que quieres ser en casa dentro de un año le da a tu mente y a tu cuerpo un lugar hacia donde caminar. No se trata de fingir que ya llegaste, sino de ensayar con cariño el camino: lo que de verdad mueve el cambio es lo que sientes al imaginar esa escena. Tu yo del futuro no es un juez ni una meta imposible, sino una invitación a caminar hacia quien ya empieza a asomarse.',
  },
  pausa_reparacion: {
    titulo: 'Estación 11 · Cuando Todo Explota: Pausa y Reparación',
    frase_ancla: 'Puedo pausar. Puedo reparar. Puedo volver a empezar.',
    imagen: {
      src: 'https://fzfncffjekempswnjilr.supabase.co/storage/v1/object/public/cosmos-code-sites/_assets/p9cdNQcq34XVgvbVHe9smHBKTOS2/9f77d2b0-adfe-44b9-ab44-6a7b64f5bda4/2d99898f2a9827c58cddd887bc82f2adf47c86bf4a3b429a3de140828a4f02e8.jpg',
      alt: 'Acuarela de una madre y su hijo juntos y en calma después de un momento difícil',
    },
    texto:
      'Todos los padres pierden la calma alguna vez; lo que más enseña no es no equivocarse, sino saber volver. Una pausa consciente de minuto y medio —nombrar la emoción, ubicarla en el cuerpo, exhalar largo y elegir qué necesitas— marca la diferencia antes de reaccionar. Reparar después, con palabras sencillas y sinceras, no es perder autoridad: muestra que el amor sigue ahí, y cada pausa y cada reparación acercan a un hogar más seguro.',
  },
};

const FRASE_ANCLA = 'No vienes a ser perfecto. Vienes a ser aprendiz.';
const ENLACE_HOTMART = 'https://pay.hotmart.com/F108620230F';
// Número de contacto: el botón abre WhatsApp con el mensaje ya escrito.
const WHATSAPP_NUMERO = '573053708446';

/**
 * Orden de las 11 estaciones: define el número que se muestra y qué reto le toca a cada persona.
 */
const ORDEN_ESTACIONES: string[] = [
  'nino_interior',
  'emociones',
  'heridas',
  'proceso',
  'abundancia',
  'bendiciones',
  'intuicion',
  'compasion',
  'presente',
  'futuro',
  'pausa_reparacion',
];

/**
 * Reto de hoy de cada una de las 11 estaciones, tomado literalmente del audiolibro oficial.
 */
const RETOS: Record<string, string> = {
  nino_interior:
    "La próxima vez que sientas que la paciencia se te agota y estés a punto de estallar ante una rabieta o un conflicto con tus hijos, haz una pausa de tres segundos antes de hablar. En ese silencio, pregúntate: ¿Le estoy respondiendo al niño que tengo en frente, o al niño asustado que vive en mí? Deja que esa pregunta te devuelva al centro.",
  emociones:
    "La próxima vez que notes que se desata una tormenta emocional en casa, antes de corregir, ordenar o pedir silencio, vas a nombrar la emoción en voz baja o alta con total neutralidad: 'Veo que estás muy enojado', o 'Siento que esto te frustró muchísimo'. No intentes solucionar el problema de inmediato; solo valida lo que ocurre.",
  heridas:
    "Hoy, cuando reconozcas que una situación cotidiana te ha picado una vieja herida o te ha hecho reaccionar con un peso desproporcionado, detente un minuto a solas. Escribe en un papel o di en voz alta qué fue lo que realmente dolió de ese recuerdo, y agradécete a ti mismo por haber sobrevivido a aquello.",
  proceso:
    "Hoy, ante esa situación que te genera mayor ansiedad o resistencia en casa, levanta las manos en un gesto simbólico de entrega. Di en voz alta: 'Esto lo suelto, confío en el proceso'. Permítete dejar de empujar la realidad por un día.",
  abundancia:
    "Hoy, antes de que termine el día, identifica tres cosas pequeñas y cotidianas en tu hogar que suelan pasar desapercibidas pero que representan riqueza real (un plato caliente, una risa compartida, el silencio de la noche, un abrazo sincero). Dilas en voz alta o anótalas en un papel.",
  bendiciones:
    "Hoy toma una situación difícil o un momento de fricción con tus hijos que todavía te cause malestar. Mírala de frente y escribe o di en voz alta una sola respuesta: ¿Qué aprendizaje invisible o qué regalo oculto me trajo esta situación?",
  intuicion:
    "Hoy, ante una decisión pequeña o un momento de duda, detente antes de pedir opiniones externas. Haz tres respiraciones profundas y pregúntate: ¿Qué me dice mi primera corazonada? Atrévete a seguir esa intuición.",
  compasion:
    "Hoy, la primera vez que notes que te atrapa la culpa o que te criticas con dureza por un error cometido en casa, detente de inmediato. Cambia esa voz interna por la frase exacta que le dirías a un amigo muy querido si estuviera pasando por tu misma situación.",
  presente:
    "Hoy, al menos tres veces durante el día, haz una pausa de diez segundos sin importar lo que estés haciendo. Usa tus sentidos: nombra mentalmente una cosa que puedas ver con detalle, un sonido sutil que puedas escuchar a lo lejos, y la textura de la superficie que tocan tus manos.",
  futuro:
    "Elige un solo gesto que tu yo del futuro haría y que tú también puedas empezar hoy: respirar tres veces antes de responder, hablarles a la altura de sus ojos, o cerrar el día con un abrazo. Escríbelo y pégalo donde lo veas todos los días.",
  pausa_reparacion:
    "Elige una situación que suele sacarte de quicio y prepara tu pausa con antelación: ¿qué vas a nombrar, dónde la vas a ubicar, cómo vas a exhalar? Y si hoy ya perdiste la calma, repárala: acércate, ponte a su altura y dile 'me alteré, y no fue tu culpa'.",
};

function calcularGanadora(respuestas: string[]): string | null {
  const puntos: Record<string, number> = {};
  let ganadora: string | null = null;
  let max = 0;
  for (const respuesta of respuestas) {
    if (!ESTACIONES[respuesta]) continue;
    puntos[respuesta] = (puntos[respuesta] ?? 0) + 1;
    if (puntos[respuesta] > max) {
      max = puntos[respuesta];
      ganadora = respuesta;
    }
  }
  return ganadora;
}

const SHELL = 'min-h-screen bg-[#FAF3E6] px-4 py-8 text-[#3B2F23] dark:bg-[#1E1913] dark:text-[#FAF3E6]';
const CARD =
  'relative overflow-hidden rounded-[28px] bg-[#FFFDF8] p-6 shadow-[0_14px_34px_-20px_rgba(59,47,35,0.45)] dark:bg-[#2A231A]';
const MUTED = 'text-[#6B5D4C] dark:text-[#D9CDB8]';
const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF3E6] dark:focus-visible:ring-offset-[#1E1913]';
const BUTTON =
  'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold transition duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none';

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className={SHELL}>
      <div className="mx-auto w-full max-w-[460px] pb-10 lg:max-w-5xl">
        <p className="font-serif text-[13px] font-semibold tracking-[0.14em] text-[#6B5D4C] dark:text-[#C9BBA6]">
          APRENDICES · Primero Tú
        </p>
        {children}
      </div>
    </main>
  );
}

/**
 * Ilustración de una estación en el resultado. Si la imagen no carga, desaparece del todo:
 * nunca se muestra el icono de imagen rota con su texto alternativo.
 */
function StationIllustration({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="relative mb-5 aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-[#F4F0E5] dark:bg-[#332C22] lg:min-h-[360px]">
        <img
          src="https://placehold.co/600x400"
          alt={alt}
          width="600"
          height="400"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    );
  }
  return (
    <div className="relative mb-5 aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-[#F4F0E5] dark:bg-[#332C22] lg:min-h-[360px]">
      <img
        src={src}
        alt={alt}
        width="928"
        height="1160"
        loading="eager"
        decoding="async"
        onError={() => setFailed(true)}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}

export default function ResultScreen() {
  const { perfil } = useParams();
  const location = useLocation();

  const respuestas = (location.state as { answers?: string[] } | null)?.answers;

  const estacionId = useMemo(() => {
    const ganadora = respuestas && respuestas.length ? calcularGanadora(respuestas) : null;
    return ganadora ?? perfil ?? '';
  }, [respuestas, perfil]);

  const estacionIdFinal =
    location.pathname === '/ventas' && !ESTACIONES[estacionId] ? 'futuro' : estacionId;
  const estacion = ESTACIONES[estacionIdFinal];

  // Nombre de la estación sin el prefijo ("Estación 1 · ") para el formulario.
  const estacionNombre = estacion ? estacion.titulo.split('·').slice(1).join('·').trim() || estacion.titulo : '';

  // Número de la estación (1 a 11) y su reto de hoy, tomado del audiolibro oficial.
  const numeroEstacion = ORDEN_ESTACIONES.indexOf(estacionIdFinal) + 1;
  const reto = RETOS[estacionIdFinal] ?? '';

  // El botón de WhatsApp abre el chat con el mensaje ya escrito y la estación de esta persona.
  const enlaceWhatsApp = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
    `Hola, hice el test y mi estación es la ${numeroEstacion}`,
  )}`;

  // Evitamos repetir el envío si se pulsa varias veces.
  const yaEnviado = useRef(false);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [acepto, setAcepto] = useState(false);
  const [errores, setErrores] = useState<{ nombre?: string; correo?: string; acepto?: string }>({});
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [trampa, setTrampa] = useState('');

  function validarNombre(valor: string) {
    return valor.trim().length < 2 ? 'Escribe tu nombre (al menos 2 letras) para poder saludarte.' : undefined;
  }
  function validarCorreo(valor: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim())
      ? undefined
      : 'Revisa tu correo: falta el arroba o el dominio (ejemplo: ana@correo.com).';
  }

  function prepararLead(nombreLimpio: string, correoLimpio: string): LeadInput {
    return {
      name: nombreLimpio,
      email: correoLimpio,
      station: estacionId,
      stationName: estacionNombre,
      diagnosis: estacion?.texto ?? '',
      reto,
      whatsapp: whatsapp.trim(),
      consent: true,
      imageUrl: estacion?.imagen?.src,
      imageAlt: estacion?.imagen?.alt,
    };
  }

  /** El botón de Hotmart no bloquea la navegación ni duplica un envío ya iniciado. */
  function alPulsarHotmart() {
    if (!yaEnviado.current && !validarNombre(nombre) && !validarCorreo(correo)) {
    }
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const nuevos = {
      nombre: validarNombre(nombre),
      correo: validarCorreo(correo),
      acepto: acepto ? undefined : 'Necesitamos tu consentimiento para poder enviarte tu resultado y tu audio.',
    };
    setErrores(nuevos);
    if (nuevos.nombre || nuevos.correo || nuevos.acepto) {
      toast.error('Revisa los campos marcados e inténtalo otra vez.');
      return;
    }
    if (yaEnviado.current) return;
    yaEnviado.current = true;
    const lead = prepararLead(nombre.trim(), correo.trim().toLowerCase());
    setEnviando(true);
    setErrorEnvio(null);
    void sendLead(lead)
      .then((result) => {
        if (!result.success) {
          throw new Error(result.message);
        }
        setNombre('');
        setCorreo('');
        setWhatsapp('');
        setAcepto(false);
        setEnviado(true);
        setEnviando(false);
        setErrorEnvio(null);
        toast.success('Tu solicitud se inició; la recepción no se puede confirmar desde el navegador.');
      })
      .catch((error: unknown) => {
        console.error('Error real al enviar el formulario:', error);
        const detail = error instanceof Error ? error.message : String(error);
        setErrorEnvio(detail.slice(0, 180));
        setEnviando(false);
        yaEnviado.current = false;
        toast.error(`No pudimos completar el envío: ${detail.slice(0, 120)}`);
      });
  }

  function reiniciarTest() {
    return (
      <Link
        to="/quiz"
        className={`${FOCUS} mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#E4D8C2] px-5 text-base font-semibold text-[#3B2F23] transition duration-150 ease-out hover:bg-[#FAF3E6] active:scale-[0.97] motion-reduce:transition-none dark:border-[#3D3428] dark:text-[#FAF3E6] dark:hover:bg-[#241E17]`}
      >
        <RotateCcw className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        Volver a hacer el test
      </Link>
    );
  }

  if (!estacion) {
    return (
      <Shell>
        <section className={`${CARD} mt-6`}>
          <AlertCircle className="h-7 w-7 text-[#B2572B]" strokeWidth={1.75} aria-hidden="true" />
          <h1 className="mt-3 font-serif text-2xl font-bold leading-snug">No encontramos ese resultado</h1>
          <p className={`mt-3 text-base leading-relaxed ${MUTED}`}>
            Puede que el enlace esté incompleto. Responde las 5 preguntas del test y te mostraremos la estación que te
            toca transitar hoy.
          </p>
          <Link
            to="/quiz"
            className={`${BUTTON} ${FOCUS} mt-5 bg-[#3A4230] text-[#FAF3E6] hover:bg-[#2F3627]`}
          >
            Hacer el quiz
          </Link>
        </section>
      </Shell>
    );
  }

  return (
    <Shell>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#6B5D4C] dark:text-[#C9BBA6]">
        TU RESULTADO
      </p>

      <section className={`${CARD} mt-3 lg:mx-auto lg:grid lg:w-full lg:max-w-5xl lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-10 lg:p-10`}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#C79A3B]/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-14 -left-10 h-36 w-36 rounded-full bg-[#B2572B]/15 blur-3xl"
            />
        {estacion.imagen ? (
          <div className="relative lg:row-span-2">
            <StationIllustration src={estacion.imagen.src} alt={estacion.imagen.alt} />
          </div>
        ) : <div className="hidden lg:block" aria-hidden="true" />}
        <div className="relative min-w-0">
          <h1 className="font-serif text-2xl font-bold leading-snug">{estacion.titulo}</h1>
          <p className={`mt-4 text-base leading-relaxed ${MUTED}`}>{estacion.texto}</p>
          {estacion.imagen ? (
            <figure className="mt-5 overflow-hidden rounded-2xl border border-[#E4D8C2] dark:border-[#3D3428]">
              <img
                src={estacion.imagen.src}
                alt={estacion.imagen.alt}
                width="928"
                height="1160"
                loading="eager"
                decoding="async"
                onError={(event) => event.currentTarget.closest('figure')?.remove()}
                className="block max-h-[320px] w-full object-cover object-center"
              />
              <figcaption className={`bg-[#FAF3E6] px-4 py-3 text-sm leading-relaxed dark:bg-[#241E17] ${MUTED}`}>
                Ilustración de {estacion.titulo}
              </figcaption>
            </figure>
          ) : null}
        </div>
      </section>

      <p className={`mt-3 px-1 text-sm leading-relaxed ${MUTED}`}>
        Este test es una guía de crecimiento personal y no sustituye la atención de un profesional.
      </p>

      <blockquote className="mt-6 rounded-r-[24px] rounded-l-md border-l-4 border-[#B2572B] bg-[#FFFDF8] py-5 pr-5 pl-5 shadow-[0_10px_26px_-22px_rgba(59,47,35,0.5)] dark:bg-[#2A231A] lg:mx-auto lg:w-full lg:max-w-5xl lg:px-8">
        <p className="font-serif text-lg font-bold italic leading-snug text-[#3B2F23] dark:text-[#FAF3E6]">
          «{estacion.frase_ancla ?? FRASE_ANCLA}»
        </p>
      </blockquote>

      <section className={`${CARD} mt-6 lg:mx-auto lg:w-full lg:max-w-5xl lg:p-8`}>
        <h2 className="font-serif text-xl font-bold leading-snug">Tu reto de hoy:</h2>
        {reto ? (
          <p className={`relative mt-3 text-base leading-relaxed ${MUTED}`}>{reto}</p>
        ) : (
          <p className={`relative mt-3 text-base leading-relaxed ${MUTED}`}>
            Completa las cinco preguntas para ver el reto que corresponde a tu estación.
          </p>
        )}
      </section>

      <section className={`${CARD} mt-6 lg:mx-auto lg:grid lg:w-full lg:max-w-5xl lg:grid-cols-2 lg:items-start lg:gap-10 lg:p-10`}>
          {enviado ? (
          <div role="status" aria-live="polite">
            <CheckCircle2 className="h-7 w-7 text-[#58724A] dark:text-[#8CA87B]" strokeWidth={1.75} aria-hidden="true" />
            <p className="mt-3 font-serif text-xl font-bold leading-snug">¡Gracias! Te hemos registrado.</p>
            <p className={`mt-3 text-base leading-relaxed ${MUTED}`}>
              Iniciamos el envío de tus datos y del resultado de {estacion.titulo}. La solicitud se envió a través del formulario de la app. Revisa tu correo y la carpeta de spam. Tu oferta está justo aquí abajo.
            </p>
            {estacion.imagen ? (
              <figure className="mt-5 overflow-hidden rounded-2xl border border-[#E4D8C2] dark:border-[#3D3428]">
                <img
                  src={estacion.imagen.src}
                  alt={estacion.imagen.alt}
                  width="928"
                  height="1160"
                  loading="eager"
                  decoding="async"
                  onError={(event) => {
                    event.currentTarget.closest('figure')?.remove();
                  }}
                  className="block max-h-[320px] w-full object-cover object-center"
                />
                <figcaption className={`bg-[#FAF3E6] px-4 py-3 text-sm leading-relaxed dark:bg-[#241E17] ${MUTED}`}>
                  Ilustración de tu reto: {estacion.titulo}
                </figcaption>
              </figure>
            ) : null}
          </div>
        ) : (
          <form onSubmit={enviar} noValidate>
            <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
              <label htmlFor="form-website">Deja este campo vacío</label>
              <input
                id="form-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={trampa}
                onChange={(evento) => setTrampa(evento.target.value)}
              />
            </div>
            <h2 className="font-serif text-xl font-bold leading-snug">
              Recibe tu resultado y el audio de tu estación
            </h2>
            <p className={`mt-2 text-base leading-relaxed ${MUTED}`}>Te lo enviamos por correo, gratis.</p>
            <label htmlFor="form-nombre" className="mt-5 block text-sm font-semibold">
              Nombre
            </label>
            <input
              id="form-nombre"
              name="name"
              type="text"
              autoComplete="name"
              value={nombre}
              onChange={(evento) => setNombre(evento.target.value)}
              onBlur={() => setErrores((previo) => ({ ...previo, nombre: validarNombre(nombre) }))}
              aria-invalid={errores.nombre ? true : undefined}
              aria-describedby={errores.nombre ? 'error-nombre' : undefined}
              className={`mt-2 min-h-[48px] w-full rounded-xl border bg-[#FFFDF8] px-4 text-base text-[#3B2F23] placeholder:text-[#6B5D4C] focus-visible:ring-2 focus-visible:ring-[#C79A3B] focus-visible:outline-none dark:bg-[#241E17] dark:text-[#FAF3E6] ${
                errores.nombre ? 'border-[#A94438]' : 'border-[#E4D8C2] dark:border-[#3D3428]'
              }`}
            />
            {errores.nombre ? (
              <p id="error-nombre" role="alert" className="mt-2 text-sm font-medium text-[#A94438] dark:text-[#E5887C]">
                {errores.nombre}
              </p>
            ) : null}

            <label htmlFor="form-correo" className="mt-5 block text-sm font-semibold">
              Correo
            </label>
            <input
              id="form-correo"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={correo}
              onChange={(evento) => setCorreo(evento.target.value)}
              onBlur={() => setErrores((previo) => ({ ...previo, correo: validarCorreo(correo) }))}
              aria-invalid={errores.correo ? true : undefined}
              aria-describedby={errores.correo ? 'error-correo' : undefined}
              className={`mt-2 min-h-[48px] w-full rounded-xl border bg-[#FFFDF8] px-4 text-base text-[#3B2F23] placeholder:text-[#6B5D4C] focus-visible:ring-2 focus-visible:ring-[#C79A3B] focus-visible:outline-none dark:bg-[#241E17] dark:text-[#FAF3E6] ${
                errores.correo ? 'border-[#A94438]' : 'border-[#E4D8C2] dark:border-[#3D3428]'
              }`}
            />
            {errores.correo ? (
              <p id="error-correo" role="alert" className="mt-2 text-sm font-medium text-[#A94438] dark:text-[#E5887C]">
                {errores.correo}
              </p>
            ) : null}

            <label htmlFor="form-whatsapp" className="mt-5 block text-sm font-semibold">
              WhatsApp <span className="font-normal">(opcional)</span>
            </label>
            <input
              id="form-whatsapp"
              name="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+57 300 000 0000"
              value={whatsapp}
              onChange={(evento) => setWhatsapp(evento.target.value)}
              className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4D8C2] bg-[#FFFDF8] px-4 text-base text-[#3B2F23] placeholder:text-[#6B5D4C] focus-visible:ring-2 focus-visible:ring-[#C79A3B] focus-visible:outline-none dark:border-[#3D3428] dark:bg-[#241E17] dark:text-[#FAF3E6]"
            />

            <div className="mt-5 flex items-start gap-3">
              <input
                id="form-consentimiento"
                name="acepto"
                type="checkbox"
                checked={acepto}
                onChange={(evento) => setAcepto(evento.target.checked)}
                aria-invalid={errores.acepto ? true : undefined}
                aria-describedby={errores.acepto ? 'error-acepto' : undefined}
                className="mt-1 h-5 w-5 shrink-0 rounded border border-[#E4D8C2] accent-[#3A4230] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3B] dark:accent-[#C79A3B]"
              />
              <label htmlFor="form-consentimiento" className="text-sm leading-relaxed">
                Acepto la{' '}
                <Link
                  to="/privacidad"
                  className={`font-semibold text-[#3A4230] underline decoration-[#C79A3B] underline-offset-2 ${FOCUS} dark:text-[#DCC17C]`}
                >
                  Política de Privacidad
                </Link>{' '}
                y doy mi consentimiento para recibir correos promocionales (puedes darte de baja en cualquier
                momento).
              </label>
            </div>
            {errores.acepto ? (
              <p id="error-acepto" role="alert" className="mt-2 text-sm font-medium text-[#A94438] dark:text-[#E5887C]">
                {errores.acepto}
              </p>
            ) : null}

            {errorEnvio ? (
              <div role="alert" className="mt-5 rounded-xl border border-[#D98A5F] bg-[#F8E8E3] p-3 text-sm leading-relaxed text-[#7D3025]">
                <p>No se pudo confirmar el envío. Tus datos siguen en el formulario; inténtalo de nuevo.</p>
                <p className="mt-2">Detalle: {errorEnvio}</p>
              </div>
            ) : null}
            <button
              type="submit"
              disabled={enviando}
              className={`${BUTTON} ${FOCUS} mt-6 bg-[#3A4230] text-[#FAF3E6] hover:bg-[#2F3627] disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {enviando ? 'Enviando…' : 'Enviarme mi resultado y mi audio'}
            </button>
          </form>
        )}


        <footer className="mt-6 border-t border-[#E4D8C2] pt-4 text-sm leading-relaxed dark:border-[#3D3428] lg:col-span-2">
          <p className="font-semibold">tuobog-Aprendices</p>
          <p className={MUTED}>Contacto: info.tuobog@gmail.com</p>
        </footer>
      </section>

      <section className="mt-6 rounded-[28px] bg-[#3A4230] p-6 text-[#FAF3E6] shadow-[0_16px_34px_-22px_rgba(58,66,48,0.9)] lg:mx-auto lg:grid lg:w-full lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:gap-8 lg:p-10">
        <p className="font-serif text-lg font-bold leading-snug">
          Esta es una de las 11 estaciones de ¡Primero Tú! Recórrelas todas, con ejercicios prácticos y audios
          cortos para llevar en el bolsillo.
        </p>
        <a
          href={ENLACE_HOTMART}
          target="_blank"
          rel="noopener noreferrer"
          onClick={alPulsarHotmart}
          className={`${BUTTON} ${FOCUS} mt-5 bg-[#C79A3B] text-[#3B2F23] hover:bg-[#A97E29]`}
        >
          <ExternalLink className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          Quiero el recorrido completo · $22
        </a>
        <a
          href={enlaceWhatsApp}
          target="_blank"
          rel="noopener noreferrer"
          className={`${BUTTON} ${FOCUS} mt-3 border border-[#E4D8C2] bg-[#FFFDF8] text-[#3B2F23] hover:bg-[#FAF3E6]`}
        >
          <MessageCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          Escribir por WhatsApp · +57 305 370 8446
        </a>
      </section>

      <div className="lg:mx-auto lg:w-full lg:max-w-5xl">{reiniciarTest()}</div>
    </Shell>
  );
}