import { useState } from "react";
import { Link } from "wouter";
import { CalendarPlus, CheckCircle2, Loader2, Youtube } from "lucide-react";
import { toast } from "sonner";
import GiselleLayout from "@/components/giselle/GiselleLayout";
import { trackEvent } from "@/lib/eventos";
import { getAttribution } from "@/lib/tracking";
import { trpc } from "@/lib/trpc";
import { PERFIL_NAO_PERGUNTADO, validarKit, type CampoKit } from "@/lib/fluenteData";

// Inscrição na aula ao vivo de 9/12/2026, 20h (live 2, YouTube). Cada link carimba a origem:
// /aula/<canal>?c=<grupo ou peça>, por exemplo /aula/whatsapp?c=wa-girls-tech.
// O lead vai para lead_contacts (leads.submit) com interest "Aula ao vivo 9/12".
// A aula de 3/12 (gravação RzwZgjXOnpA, interest "Aula ao vivo 3/12") ficou no histórico do git.

const INK = "#0f3141";
const TEAL = "#078aa7";
const MINT = "#61e8bf";

export const AULA_0912 = {
  titulo: "Você já usa IA todo dia? 4 pedidos para pegar a IA inventando",
  quando: "Quarta, 9 de dezembro, às 20h (Brasília)",
  youtube: "https://www.youtube.com/watch?v=GRx2HW9EeEc",
  agenda:
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" +
    encodeURIComponent("Aula ao vivo: Você já usa IA todo dia? 4 pedidos para pegar a IA inventando") +
    "&dates=20261209T230000Z/20261210T000000Z" +
    "&details=" +
    encodeURIComponent("Ao vivo no YouTube: https://www.youtube.com/watch?v=GRx2HW9EeEc"),
};

const CANAIS = ["whatsapp", "instagram", "youtube", "linkedin", "facebook", "email"] as const;

const STORAGE_KEY = "aula0912.inscrito";

function jaInscrito(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

const inputClass =
  "w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm text-[#0f3141] placeholder:text-slate-400 focus:border-[#078aa7] focus:outline-none";

function Confirmado() {
  return (
    <div className="space-y-4 rounded-[2rem] bg-white p-6 shadow-[0_18px_60px_rgba(15,49,65,0.25)] sm:p-9">
      <p className="flex items-center gap-2 font-baloo text-xl font-bold" style={{ color: INK }}>
        <CheckCircle2 className="size-6" style={{ color: TEAL }} />
        Inscrição feita. Te espero lá!
      </p>
      <p className="text-sm leading-6 text-slate-600">
        A aula é quarta, 9/12, às 20h. Para não perder, toque em "Lembrar" no YouTube ou ponha na sua agenda agora.
      </p>
      <a
        href={AULA_0912.youtube}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("aula-youtube")}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-bold text-white transition hover:brightness-110"
        style={{ backgroundColor: INK }}
      >
        <Youtube className="size-4" />
        Abrir a aula no YouTube
      </a>
      <a
        href={AULA_0912.agenda}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("aula-agenda")}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 px-7 py-3.5 text-sm font-bold transition hover:bg-slate-50"
        style={{ borderColor: INK, color: INK }}
      >
        <CalendarPlus className="size-4" />
        Pôr na minha agenda
      </a>
    </div>
  );
}

function Formulario({ canal, onFeito }: { canal?: string; onFeito: () => void }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [whats, setWhats] = useState("");
  const [erros, setErros] = useState<Partial<Record<CampoKit, string>>>({});

  const mutation = trpc.leads.submit.useMutation({
    onSuccess: () => {
      trackEvent("form-ok");
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* sem armazenamento local */
      }
      onFeito();
    },
    onError: (error) => {
      trackEvent("form-falha");
      toast.error(error.message || "Não foi possível enviar. Tente novamente.");
    },
  });

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const encontrados = validarKit({ nome, email });
    const primeiro = (["nome", "email"] as CampoKit[]).find((c) => encontrados[c]);
    if (primeiro) {
      setErros(encontrados);
      trackEvent("form-erro", primeiro);
      toast.error(encontrados[primeiro]);
      document.getElementById(`fa-${primeiro}`)?.focus();
      return;
    }
    setErros({});
    const attribution = getAttribution();
    mutation.mutate({
      route: "/aula",
      persona: PERFIL_NAO_PERGUNTADO,
      name: nome,
      email,
      phone: whats,
      interest: "Aula ao vivo 9/12",
      message: "Inscrição na aula ao vivo de 9/12/2026, 20h: Você já usa IA todo dia? 4 pedidos para pegar a IA inventando.",
      source: canal ?? attribution.source ?? "aula",
      campaign: attribution.campaign ?? "aula0912",
      howFound: canal ?? attribution.source ?? "",
    });
  };

  const campo = (id: CampoKit, rotulo: string, valor: string, set: (v: string) => void, extra: object) => (
    <div>
      <label className="block text-sm font-bold" style={{ color: INK }} htmlFor={`fa-${id}`}>
        {rotulo}
      </label>
      <input
        id={`fa-${id}`}
        className={`mt-1.5 ${inputClass} ${erros[id] ? "border-red-500" : ""}`}
        value={valor}
        aria-invalid={erros[id] ? true : undefined}
        onChange={(e) => {
          set(e.target.value);
          if (erros[id]) setErros((a) => ({ ...a, [id]: undefined }));
        }}
        {...extra}
      />
      {erros[id] ? <p className="mt-1.5 text-sm font-semibold text-red-600">{erros[id]}</p> : null}
    </div>
  );

  return (
    <form
      onSubmit={enviar}
      noValidate
      className="space-y-4 rounded-[2rem] bg-white p-6 shadow-[0_18px_60px_rgba(15,49,65,0.25)] sm:p-9"
    >
      <div>
        <p className="font-baloo text-xl font-bold" style={{ color: INK }}>
          Garanta o seu lugar
        </p>
        <p className="mt-1 text-sm text-slate-500">É grátis. Assim que você se inscrever, o link da aula aparece aqui.</p>
      </div>
      {campo("nome", "Seu nome", nome, setNome, { maxLength: 160, autoComplete: "given-name", enterKeyHint: "next" })}
      {campo("email", "Seu e-mail", email, setEmail, {
        type: "email",
        inputMode: "email",
        autoComplete: "email",
        autoCapitalize: "none",
        maxLength: 320,
        enterKeyHint: "next",
      })}
      <div>
        <label className="block text-sm font-bold" style={{ color: INK }} htmlFor="fa-whats">
          WhatsApp <span className="font-normal text-slate-400">(opcional, para o lembrete)</span>
        </label>
        <input
          id="fa-whats"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={40}
          placeholder="(31) 99999-9999"
          className={`mt-1.5 ${inputClass}`}
          value={whats}
          onChange={(e) => setWhats(e.target.value)}
        />
      </div>
      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60"
        style={{ backgroundColor: INK }}
      >
        {mutation.isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Enviando...
          </>
        ) : (
          "Quero participar"
        )}
      </button>
      <p className="text-xs leading-5 text-slate-500">
        Ao se inscrever, você autoriza a Giselle Falcão e a NOKAHI EDU a enviar o link, o lembrete e e-mails sobre IA no
        trabalho, conforme a{" "}
        <Link href="/privacidade" className="font-semibold hover:underline" style={{ color: TEAL }}>
          Política de Privacidade
        </Link>
        . Dá para sair a qualquer momento.
      </p>
    </form>
  );
}

export default function GiselleAula({ canal }: { canal?: string }) {
  const canalValido = CANAIS.includes(canal as (typeof CANAIS)[number]) ? canal : undefined;
  const [feito, setFeito] = useState(() => jaInscrito());

  return (
    <GiselleLayout>
      <section className="relative overflow-hidden" style={{ backgroundColor: INK }}>
        <div className="container relative grid gap-8 py-8 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: MINT }}>
              Aula ao vivo e gratuita · YouTube
            </p>
            <h1 className="mt-3 font-baloo text-4xl font-bold leading-[1.05] text-white sm:text-5xl">
              {AULA_0912.titulo}
            </h1>
            <p className="mt-3 text-lg font-bold" style={{ color: MINT }}>
              {AULA_0912.quando}
            </p>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
              Serve para quem está começando e para quem já usa IA todo dia. Em uma hora, ao vivo, eu mostro as 3
              perguntas que eu faço antes de confiar no que a IA respondeu e 4 pedidos que fazem a IA mostrar onde está
              supondo ou inventando. No fim, coloco duas IAs lado a lado com a mesma pergunta, para a gente ver o que
              acontece. Sem termo difícil.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <img
                src="/brand/giselle-retrato-3.jpg"
                alt="Giselle Falcão"
                className="size-16 rounded-full object-cover ring-2"
                style={{ borderColor: MINT }}
              />
              <p className="text-sm leading-6 text-slate-300">
                <span className="font-bold text-white">Giselle Falcão</span>
                <br />
                Dados e IA aplicados a problemas reais · NOKAHI EDU
              </p>
            </div>
          </div>
          <div>{feito ? <Confirmado /> : <Formulario canal={canalValido} onFeito={() => setFeito(true)} />}</div>
        </div>
      </section>
    </GiselleLayout>
  );
}
