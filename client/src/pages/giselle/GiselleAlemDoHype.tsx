import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FlaskConical,
  Lightbulb,
  Loader2,
  Lock,
  MessageCircle,
  PenLine,
  RotateCcw,
  SearchCheck,
  Share2,
  ShieldCheck,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";
import GiselleLayout from "@/components/giselle/GiselleLayout";
import { trackEvent } from "@/lib/eventos";
import { getAttribution } from "@/lib/tracking";
import { trpc } from "@/lib/trpc";
import {
  AH_VERSAO,
  ESCALA,
  ORDEM_BLOCOS,
  PAPEIS,
  PERGUNTAS_ESTUDO,
  UFS,
  getItem,
  montarProva,
  pontuar,
  type Bloco,
  type CampoEstudo,
  type Dimensao,
  type Item,
  type ItemEscala,
  type PapelId,
  type Resposta,
  type Resultado,
} from "@shared/alemDoHype";
import {
  AH_CAMPANHA,
  AH_CANAIS,
  AH_ROTA,
  BLOCOS,
  CONTEXTO_RECONHECER,
  DIMENSOES,
  PERFIS,
  PORTAS,
  RETRATO_DE_MOMENTO,
  TENDENCIAS,
  ah,
  estudo,
  faixaGeral,
  linkCompartilhar,
  proximoPasso,
  relatorio,
  textoCompartilhar,
  whatsappCompartilhar,
  type AhCanal,
} from "@/lib/alemDoHypeData";

// Teste "Além do Hype": isca (resultado na hora, relatório completo com e-mail)
// e estudo (respostas anônimas de quem aceita). Itens e pontuação em
// shared/alemDoHype.ts; textos em lib/alemDoHypeData.ts.
//
// A resposta certa só aparece no fim de cada rodada, nunca item a item: assim
// uma resposta não ensina a seguinte dentro da mesma rodada (importa para o
// estudo) e a revelação vira um momento da página.

const INK = "#0f3141";
const TEAL = "#078aa7";
const MINT = "#61e8bf";
const VIOLETA = "#6b21a8";

const ICONE_BLOCO: Record<Bloco, typeof Camera> = {
  imagem: Camera,
  texto: PenLine,
  mito: Lightbulb,
  conferir: SearchCheck,
  usar: Wand2,
};

type Etapa = "convite" | "palpite" | "abre-bloco" | "questao" | "fecha-bloco" | "papel" | "resultado";

const MARCA_FEITO = "ah-feito";

function novoSid() {
  try {
    return crypto.randomUUID();
  } catch {
    // Navegador antigo: UUID v4 montado à mão (só precisa ser único por tentativa)
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = Math.floor(Math.random() * 16);
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
  }
}

const agoraMs = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

// ------------------------------------------------------------------ peças

function Barra({ feito, total }: { feito: number; total: number }) {
  return (
    <div className="flex items-center gap-3" aria-label={`Questão ${Math.min(feito + 1, total)} de ${total}`}>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: MINT }}
          initial={false}
          animate={{ width: `${(feito / total) * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
      <span className="text-xs font-bold tabular-nums text-white/70">
        {Math.min(feito + 1, total)}/{total}
      </span>
    </div>
  );
}

/** Os quatro botões da escala: lado esquerdo = "ruído", direito = "sinal"; em cima "acho", embaixo "com certeza". */
function BotoesEscala({ bloco, onResponder, travado }: { bloco: Exclude<Bloco, "usar">; onResponder: (r: number) => void; travado: boolean }) {
  const { botoes } = ESCALA[bloco];
  const ordem = [1, 2, 0, 3]; // linha 1: acho/acho; linha 2: certeza/certeza
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
      {ordem.map((r) => {
        const certeza = r === 0 || r === 3;
        const ladoSinal = r >= 2;
        const cor = ladoSinal ? VIOLETA : TEAL;
        return (
          <motion.button
            key={r}
            type="button"
            disabled={travado}
            whileTap={{ scale: 0.96 }}
            onClick={() => onResponder(r)}
            className="min-h-[3.25rem] rounded-2xl border-2 px-3 py-3 text-sm font-bold leading-tight transition disabled:opacity-60 sm:text-base"
            style={certeza ? { backgroundColor: cor, borderColor: cor, color: "#fff" } : { backgroundColor: "#fff", borderColor: cor, color: cor }}
          >
            {botoes[r]}
          </motion.button>
        );
      })}
    </div>
  );
}

function CartaoQuestao({ item, onPronto }: { item: Item; onPronto: () => void }) {
  // O relógio da resposta começa quando o estímulo está na tela (na imagem, depois de carregar).
  useEffect(() => {
    if (item.bloco !== "imagem") onPronto();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  if (item.bloco === "imagem") {
    return (
      <div className="mx-auto w-full max-w-[22rem] overflow-hidden rounded-3xl bg-slate-200 shadow-xl sm:max-w-sm">
        <img src={item.arquivo} alt={item.alt} width={800} height={800} onLoad={onPronto} onError={onPronto} className="aspect-square w-full object-cover" />
      </div>
    );
  }
  if (item.bloco === "texto") {
    return (
      <div className="rounded-3xl bg-[#fffaf0] p-6 shadow-xl sm:p-8">
        <PenLine className="size-5 text-amber-700/60" />
        <p className="mt-3 whitespace-pre-line font-serif text-lg leading-8 text-slate-800 sm:text-xl sm:leading-9">{item.texto}</p>
      </div>
    );
  }
  if (item.bloco === "mito") {
    return (
      <div className="rounded-3xl bg-white p-6 shadow-xl sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: TEAL }}>
          Dizem por aí
        </p>
        <p className="mt-3 font-baloo text-xl font-bold leading-8 sm:text-2xl sm:leading-9" style={{ color: INK }}>
          “{item.frase}”
        </p>
      </div>
    );
  }
  if (item.bloco === "conferir") {
    return (
      <div className="space-y-3 rounded-3xl bg-white p-5 shadow-xl sm:p-7">
        {item.contexto ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm leading-6 text-slate-700">{item.contexto}</p>
        ) : null}
        <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-md px-4 py-3 text-sm leading-6 text-white sm:text-base" style={{ backgroundColor: TEAL }}>
          {item.pergunta}
        </div>
        <div className="flex max-w-[92%] items-start gap-2">
          <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
            <Bot className="size-4 text-slate-500" />
          </span>
          <div className="rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3 text-sm leading-6 text-slate-800 sm:text-base">{item.resposta}</div>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-3xl bg-white p-6 shadow-xl sm:p-8">
      <p className="font-baloo text-lg font-bold leading-7 sm:text-xl sm:leading-8" style={{ color: INK }}>
        {item.situacao}
      </p>
    </div>
  );
}

const acertou = (item: Item, r: number) => (item.bloco === "usar" ? (item.opcoes[r]?.pontos ?? 0) === 1 : (r >= 2) === item.sinal);

function rotuloVerdade(item: ItemEscala) {
  const e = ESCALA[item.bloco];
  return item.sinal ? e.sinal : e.ruido;
}

/** Fim da rodada: a verdade de cada item, virando em sequência. */
function Revelacao({ bloco, itens, respostas, comentado }: { bloco: Bloco; itens: Item[]; respostas: Map<string, number>; comentado?: boolean }) {
  const reduz = useReducedMotion();
  const entrada = (i: number) => ({
    initial: reduz ? { opacity: 0 } : { opacity: 0, rotateY: 80 },
    animate: { opacity: 1, rotateY: 0 },
    transition: { delay: comentado ? 0 : 0.12 * i, duration: 0.4 },
  });
  const Marca = ({ ok }: { ok: boolean }) => (
    <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-white ${ok ? "bg-emerald-500" : "bg-rose-400"}`}>
      {ok ? <Check className="size-4" /> : <X className="size-4" />}
      <span className="sr-only">{ok ? "Você acertou" : "Você errou"}</span>
    </span>
  );

  if (bloco === "imagem") {
    return (
      <div className={comentado ? "space-y-3" : "grid grid-cols-4 gap-2 sm:gap-3"}>
        {itens.map((item, i) => {
          if (item.bloco !== "imagem") return null;
          const ok = acertou(item, respostas.get(item.id) ?? -1);
          const miniatura = (
            <div className={`relative overflow-hidden rounded-2xl ${comentado ? "w-24 shrink-0" : ""}`}>
              <img src={item.arquivo} alt={item.alt} width={200} height={200} loading="lazy" className="aspect-square w-full object-cover" />
              <span
                className="absolute inset-x-0 bottom-0 px-1 py-1 text-center text-[10px] font-bold uppercase tracking-wide text-white sm:text-xs"
                style={{ backgroundColor: item.sinal ? VIOLETA : TEAL }}
              >
                {item.sinal ? "IA" : "Foto"}
              </span>
              <span className="absolute right-1 top-1">
                <Marca ok={ok} />
              </span>
            </div>
          );
          return (
            <motion.div key={item.id} {...entrada(i)} className={comentado ? "flex items-start gap-3" : ""}>
              {miniatura}
              {comentado ? <p className="text-sm leading-6 text-slate-600">{item.explicacao}</p> : null}
            </motion.div>
          );
        })}
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {itens.map((item, i) => {
        const r = respostas.get(item.id) ?? -1;
        const ok = acertou(item, r);
        let titulo: string;
        let verdade: string;
        if (item.bloco === "texto") {
          titulo = item.texto.split("\n")[0].slice(0, 70).replace(/[\s.,;:—-]+$/, "") + "…";
          verdade = item.autoria;
        } else if (item.bloco === "mito") {
          titulo = item.frase;
          verdade = rotuloVerdade(item);
        } else if (item.bloco === "conferir") {
          titulo = item.pergunta;
          verdade = rotuloVerdade(item);
        } else if (item.bloco === "usar") {
          titulo = item.situacao;
          verdade = `Rende mais: ${item.opcoes.find((o) => o.pontos === 1)?.texto ?? ""}`;
        } else return null;
        return (
          <motion.li key={item.id} {...entrada(i)} className="flex items-start gap-3 rounded-2xl bg-white p-3.5 text-left sm:p-4">
            <Marca ok={ok} />
            <div className="min-w-0">
              <p className="text-sm leading-6 text-slate-600">{titulo}</p>
              <p className="mt-0.5 text-sm font-bold leading-6" style={{ color: INK }}>
                {verdade}
              </p>
              {comentado ? <p className="mt-1 text-sm leading-6 text-slate-600">{item.explicacao}</p> : null}
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}

// ---------------------------------------------------------------- resultado

function Anel({ valor }: { valor: number }) {
  const reduz = useReducedMotion();
  const [n, setN] = useState(reduz ? valor : 0);
  useEffect(() => {
    if (reduz) return;
    let quadro = 0;
    const inicio = agoraMs();
    const passo = () => {
      const p = Math.min(1, (agoraMs() - inicio) / 1100);
      setN(Math.round(valor * (1 - (1 - p) ** 3)));
      if (p < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [valor, reduz]);
  const R = 52;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative size-36 shrink-0">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="10" />
        <motion.circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          stroke={MINT}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - valor / 100) }}
          transition={{ duration: reduz ? 0 : 1.1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="font-baloo text-4xl font-extrabold leading-none tabular-nums">{n}</span>
        <span className="text-xs font-bold opacity-70">de 100</span>
      </div>
    </div>
  );
}

const EIXOS: Dimensao[] = ["reconhecer", "entender", "conferir", "usar"];

/** Radar de quatro eixos (losango), com a área crescendo do centro. */
function Radar({ dimensoes }: { dimensoes: Record<Dimensao, number> }) {
  const reduz = useReducedMotion();
  const cx = 160;
  const cy = 118;
  const raio = 80;
  const ponto = (i: number, v: number) => {
    const ang = -Math.PI / 2 + (i * Math.PI) / 2;
    return [cx + Math.cos(ang) * raio * (v / 100), cy + Math.sin(ang) * raio * (v / 100)] as const;
  };
  const poligono = (v: (i: number) => number) => EIXOS.map((_, i) => ponto(i, v(i)).join(",")).join(" ");
  // Rótulos fora do losango: em cima e embaixo em uma linha; nas laterais, nome e nota em duas.
  const rotulos = [
    { x: cx, y: 22, ancora: "middle" as const, duasLinhas: false },
    { x: cx + raio + 10, y: cy - 3, ancora: "start" as const, duasLinhas: true },
    { x: cx, y: cy + raio + 22, ancora: "middle" as const, duasLinhas: false },
    { x: cx - raio - 10, y: cy - 3, ancora: "end" as const, duasLinhas: true },
  ];
  return (
    <svg viewBox="0 0 320 232" className="mx-auto w-full max-w-[24rem]" role="img" aria-label={EIXOS.map((d) => `${DIMENSOES[d].rotulo}: ${dimensoes[d]} de 100`).join("; ")}>
      {[25, 50, 75, 100].map((v) => (
        <polygon key={v} points={poligono(() => v)} fill="none" stroke="#cbd5e1" strokeWidth={v === 100 ? 1.2 : 0.6} />
      ))}
      {EIXOS.map((_, i) => {
        const [x, y] = ponto(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#cbd5e1" strokeWidth="0.6" />;
      })}
      <motion.polygon
        points={poligono((i) => dimensoes[EIXOS[i]])}
        fill="rgba(7,138,167,0.28)"
        stroke={TEAL}
        strokeWidth="2.5"
        strokeLinejoin="round"
        style={{ transformOrigin: `${cx}px ${cy}px` }}
        initial={reduz ? false : { scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
      />
      {EIXOS.map((d, i) => {
        const [x, y] = ponto(i, dimensoes[d]);
        return <circle key={d} cx={x} cy={y} r="4" fill={TEAL} stroke="#fff" strokeWidth="1.5" />;
      })}
      {EIXOS.map((d, i) => {
        const r = rotulos[i];
        return (
          <text key={d} x={r.x} y={r.y} textAnchor={r.ancora} className="fill-slate-700 text-[12px] font-bold">
            {r.duasLinhas ? (
              <>
                <tspan x={r.x}>{DIMENSOES[d].rotulo}</tspan>
                <tspan x={r.x} dy="15" fill={TEAL}>
                  {dimensoes[d]}
                </tspan>
              </>
            ) : (
              <>
                {DIMENSOES[d].rotulo} <tspan fill={TEAL}>{dimensoes[d]}</tspan>
              </>
            )}
          </text>
        );
      })}
    </svg>
  );
}

function BarraAcerto({ rotulo, acertos, n, cor }: { rotulo: string; acertos: number; n: number; cor: string }) {
  const p = n > 0 ? Math.round((acertos / n) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-bold" style={{ color: INK }}>
          {rotulo}
        </span>
        <span className="tabular-nums text-slate-600">{n > 0 ? `${acertos} de ${n} certas` : "você não usou"}</span>
      </div>
      <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-slate-100">
        <motion.div className="h-full rounded-full" style={{ backgroundColor: cor }} initial={{ width: 0 }} animate={{ width: `${p}%` }} transition={{ duration: 0.8, delay: 0.3 }} />
      </div>
    </div>
  );
}

function Compartilhar({ resultado }: { resultado: Resultado }) {
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoCompartilhar(resultado));
      toast.success("Texto copiado. É só colar onde quiser.");
    } catch {
      toast.error("Não deu para copiar. O link é " + linkCompartilhar());
    }
  };
  const nativo = async () => {
    try {
      await navigator.share({ title: "Além do Hype", text: textoCompartilhar(resultado) });
    } catch {
      /* a pessoa fechou a folha de compartilhar */
    }
  };
  const podeNativo = typeof navigator !== "undefined" && typeof navigator.share === "function";
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={whatsappCompartilhar(resultado)}
        target="_blank"
        rel="noopener noreferrer"
        data-cta="teste-ia-compartilhar-whatsapp"
        className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-95"
      >
        <MessageCircle className="size-4" />
        Desafiar no WhatsApp
      </a>
      {podeNativo ? (
        <button type="button" onClick={nativo} data-cta="teste-ia-compartilhar" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/10">
          <Share2 className="size-4" />
          Compartilhar
        </button>
      ) : null}
      <button type="button" onClick={copiar} data-cta="teste-ia-copiar" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/10">
        <Copy className="size-4" />
        Copiar
      </button>
    </div>
  );
}

function RelatorioCompleto({
  resultado,
  itens,
  respostas,
  papel,
  canal,
}: {
  resultado: Resultado;
  itens: Item[];
  respostas: Map<string, number>;
  papel: PapelId | null;
  canal?: AhCanal;
}) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [aceite, setAceite] = useState(false);
  const [aberto, setAberto] = useState(false);
  const envio = trpc.leads.submit.useMutation({
    onSuccess: () => {
      setAberto(true);
      trackEvent("teste-ia", "relatorio-aberto");
    },
    onError: (erro) => toast.error(erro.message || "Não foi possível enviar agora. Tente de novo em instantes."),
  });

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const atribuicao = getAttribution();
    const passo = proximoPasso(papel, resultado.geral);
    const papelRotulo = PAPEIS.find((p) => p.id === papel)?.rotulo ?? "não informou";
    envio.mutate({
      route: AH_ROTA,
      persona: `Teste Além do Hype · ${PERFIS[resultado.perfil].nome}`,
      name: nome,
      email,
      interest: `Próximo passo sugerido: nível ${passo.nivel}`,
      // Só a faixa da nota: a nota exata e as respostas não vão para o cadastro.
      message: `Fez o teste Além do Hype e pediu o relatório completo. Perfil: ${PERFIS[resultado.perfil].nome}. Nota geral ${faixaGeral(
        resultado.geral,
      )}. Usa IA: ${papelRotulo}. Próximo passo sugerido: nível ${passo.nivel} (${passo.curso}).`,
      source: canal ?? atribuicao.source ?? "teste-ia",
      campaign: atribuicao.campaign ?? AH_CAMPANHA,
      howFound: canal ?? atribuicao.source ?? "",
    });
  };

  if (!aberto) {
    return (
      <form onSubmit={enviar} className="space-y-4 rounded-3xl border-2 border-dashed p-6 sm:p-8" style={{ borderColor: TEAL, backgroundColor: "#f3fbfc" }}>
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full text-white" style={{ backgroundColor: TEAL }}>
            <Lock className="size-5" />
          </span>
          <div>
            <h2 className="font-baloo text-2xl font-extrabold" style={{ color: INK }}>
              {relatorio.titulo}
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">{relatorio.texto}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-bold" style={{ color: INK }} htmlFor="ah-nome">
              Seu nome *
            </label>
            <input
              id="ah-nome"
              required
              minLength={2}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              autoComplete="name"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-[#078aa7]"
            />
          </div>
          <div>
            <label className="block text-sm font-bold" style={{ color: INK }} htmlFor="ah-email">
              Seu e-mail *
            </label>
            <input
              id="ah-email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-[#078aa7]"
            />
          </div>
        </div>
        <label className="flex items-start gap-3 text-sm leading-6 text-slate-600">
          <input type="checkbox" required checked={aceite} onChange={(e) => setAceite(e.target.checked)} className="mt-1 size-4 shrink-0 accent-[#078aa7]" />
          <span>
            {relatorio.consentimento}{" "}
            <Link href="/privacidade" className="font-bold underline" style={{ color: TEAL }}>
              Política de privacidade
            </Link>
            .
          </span>
        </label>
        <button
          type="submit"
          disabled={envio.isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-bold text-white transition hover:brightness-110 disabled:opacity-60 sm:w-auto"
          style={{ backgroundColor: INK }}
        >
          {envio.isPending ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5" />}
          {relatorio.botao}
        </button>
      </form>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="flex items-start gap-3 rounded-3xl bg-[#eef8f9] p-5">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" style={{ color: TEAL }} />
        <p className="text-sm leading-6 text-slate-700">Pronto, {nome.split(" ")[0]}. O relatório completo está logo abaixo.</p>
      </div>
      <div>
        <h2 className="font-baloo text-2xl font-extrabold" style={{ color: INK }}>
          Um treino para cada dimensão
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {EIXOS.map((d) => (
            <div key={d} className="rounded-3xl border border-slate-200 bg-white p-5">
              <p className="flex items-baseline justify-between gap-3">
                <span className="font-baloo text-lg font-bold" style={{ color: INK }}>
                  {DIMENSOES[d].rotulo}
                </span>
                <span className="text-sm font-bold tabular-nums" style={{ color: TEAL }}>
                  {resultado.dimensoes[d]} de 100
                </span>
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-500">{DIMENSOES[d].oQueMede}</p>
              <p className="mt-2 text-sm leading-6 text-slate-700">{DIMENSOES[d].treino}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-500">{CONTEXTO_RECONHECER}</p>
      </div>
      <div>
        <h2 className="font-baloo text-2xl font-extrabold" style={{ color: INK }}>
          Gabarito comentado
        </h2>
        <div className="mt-4 space-y-7">
          {ORDEM_BLOCOS.map((bloco) => (
            <div key={bloco}>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em]" style={{ color: TEAL }}>
                {BLOCOS[bloco].titulo}
              </p>
              <div className="rounded-3xl bg-slate-50 p-3 sm:p-4">
                <Revelacao bloco={bloco} itens={itens.filter((i) => i.bloco === bloco)} respostas={respostas} comentado />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ------------------------------------------------------------------ página

export default function GiselleAlemDoHype({ canal }: { canal?: string }) {
  const canalValido = AH_CANAIS.includes(canal as AhCanal) ? (canal as AhCanal) : undefined;
  const reduz = useReducedMotion();

  const [etapa, setEtapa] = useState<Etapa>("convite");
  const [semente, setSemente] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const [participa, setParticipa] = useState<boolean | null>(null);
  const [previsao, setPrevisao] = useState<number | null>(null);
  const [indice, setIndice] = useState(0);
  const [respostas, setRespostas] = useState<Resposta[]>([]);
  const [papel, setPapel] = useState<PapelId | null>(null);
  const [perfilEstudo, setPerfilEstudo] = useState<Partial<Record<CampoEstudo | "uf", string>>>({});
  const [detalhes, setDetalhes] = useState(false);
  const [travado, setTravado] = useState(false);

  const sid = useRef(novoSid());
  const inicioQuestao = useRef(0);
  const inicioProva = useRef(0);
  const enviado = useRef(false);
  const topo = useRef<HTMLDivElement>(null);

  const prova = useMemo(() => montarProva(semente).map((id) => getItem(id)!), [semente]);
  const item = prova[indice];
  const bloco = item?.bloco ?? "usar";
  const itensDoBloco = useMemo(() => prova.filter((i) => i.bloco === bloco), [prova, bloco]);
  const mapaRespostas = useMemo(() => new Map(respostas.map((r) => [r.id, r.r] as const)), [respostas]);
  const resultado = useMemo(() => (etapa === "resultado" ? pontuar(respostas) : null), [etapa, respostas]);

  const registrar = trpc.estudoIa.registrar.useMutation();

  // Cada troca de tela volta ao topo do palco (a tela anterior pode ter rolado).
  // Salto seco, repetido depois da animação: rolagem suave é cancelada quando a
  // altura da página muda no meio do caminho.
  const primeiraTela = useRef(true);
  useEffect(() => {
    if (primeiraTela.current) {
      primeiraTela.current = false;
      return;
    }
    const ajustar = () => {
      const el = topo.current;
      if (!el) return;
      const alvo = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64);
      if (Math.abs(window.scrollY - alvo) > 8) window.scrollTo({ top: alvo, behavior: "auto" });
    };
    ajustar();
    const t = window.setTimeout(ajustar, 340);
    return () => window.clearTimeout(t);
  }, [etapa, indice]);

  // Carrega a próxima imagem antes de ela aparecer
  useEffect(() => {
    const proximo = prova[indice + 1];
    if (proximo?.bloco === "imagem") new Image().src = proximo.arquivo;
  }, [prova, indice]);

  const comecar = (comEstudo: boolean) => {
    setParticipa(comEstudo);
    setEtapa("palpite");
    inicioProva.current = agoraMs();
    trackEvent("teste-ia", comEstudo ? "inicio-estudo" : "inicio-sem-estudo");
  };

  const responder = (r: number) => {
    if (travado || !item) return;
    setTravado(true);
    const t = Math.max(0, Math.round(agoraMs() - inicioQuestao.current));
    setRespostas((antes) => [...antes, { id: item.id, r, t }]);
    window.setTimeout(
      () => {
        const ultimoDoBloco = prova[indice + 1]?.bloco !== item.bloco;
        if (ultimoDoBloco) {
          setEtapa("fecha-bloco");
          trackEvent("teste-ia", `fim-${item.bloco}`);
        } else setIndice(indice + 1);
        setTravado(false);
      },
      reduz ? 0 : 220,
    );
  };

  // A posição seguinte é calculada a partir desta tela, e não somada ao valor
  // atual: o botão continua clicável durante a animação de saída, e um toque
  // duplo somaria duas vezes e pularia uma questão.
  const depoisDoBloco = () => {
    const proximo = indice + 1;
    if (proximo >= prova.length) setEtapa("papel");
    else {
      setIndice(proximo);
      setEtapa("abre-bloco");
    }
  };

  const verResultado = () => {
    setEtapa("resultado");
    const r = pontuar(respostas);
    trackEvent("teste-ia", `resultado-${r.perfil}`);
    let repetida = false;
    try {
      repetida = localStorage.getItem(MARCA_FEITO) === "1";
      localStorage.setItem(MARCA_FEITO, "1");
    } catch {
      /* sem armazenamento local: conta como primeira vez */
    }
    if (participa && !enviado.current) {
      enviado.current = true;
      const filtrar = (v?: string) => (v ? v : undefined);
      registrar.mutate({
        sid: sid.current,
        versao: AH_VERSAO,
        participa: true,
        dispositivo: window.matchMedia("(max-width: 767px)").matches ? "celular" : "computador",
        origem: canalValido ?? getAttribution().source ?? undefined,
        repetida,
        previsao: previsao ?? undefined,
        papel: papel ?? undefined,
        faixaEtaria: filtrar(perfilEstudo.faixaEtaria),
        escolaridade: filtrar(perfilEstudo.escolaridade),
        usoIa: filtrar(perfilEstudo.usoIa),
        area: filtrar(perfilEstudo.area),
        uf: filtrar(perfilEstudo.uf),
        duracaoMs: Math.round(agoraMs() - inicioProva.current),
        respostas,
      });
    }
  };

  const recomecar = () => {
    sid.current = novoSid();
    enviado.current = false;
    setSemente(Math.floor(Math.random() * 2 ** 31));
    setRespostas([]);
    setIndice(0);
    setPrevisao(null);
    setPapel(null);
    setPerfilEstudo({});
    setEtapa("convite");
    trackEvent("teste-ia", "refazer");
  };

  const troca = {
    initial: reduz ? { opacity: 0 } : { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    exit: reduz ? { opacity: 0 } : { opacity: 0, x: -40 },
    transition: { duration: 0.28 },
  };
  const Icone = ICONE_BLOCO[bloco];
  const numeroDoBloco = ORDEM_BLOCOS.indexOf(bloco) + 1;
  const acertosDoBloco = itensDoBloco.filter((i) => acertou(i, mapaRespostas.get(i.id) ?? -1)).length;
  const passo = resultado ? proximoPasso(papel, resultado.geral) : null;
  const acertouDe10 = resultado && resultado.totalEscala > 0 ? Math.round((resultado.acertos / resultado.totalEscala) * 10) : 0;

  return (
    <GiselleLayout>
      <section className={`relative overflow-hidden ${etapa === "resultado" ? "" : "min-h-[calc(100svh-4rem)]"}`} style={{ backgroundColor: INK }}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_85%,rgba(97,232,191,0.20),transparent_45%),radial-gradient(circle_at_8%_8%,rgba(107,33,168,0.30),transparent_42%)]" />
        <div ref={topo} className="container relative py-8 sm:py-14">
          <div className="mx-auto max-w-2xl">
            {etapa !== "convite" && etapa !== "resultado" ? (
              <div className="mb-6">
                <Barra feito={etapa === "papel" ? prova.length : respostas.length} total={prova.length} />
              </div>
            ) : null}

            <AnimatePresence mode="wait">
              {etapa === "convite" ? (
                <motion.div key="convite" {...troca}>
                  <p className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em]" style={{ color: MINT }}>
                    <span className="size-2 animate-pulse rounded-full" style={{ backgroundColor: MINT }} />
                    {ah.selo}
                  </p>
                  <h1 className="mt-5 font-baloo text-4xl font-extrabold leading-[1.05] text-white sm:text-6xl">{ah.titulo}</h1>
                  <p className="mt-4 text-base leading-7 text-white/80 sm:text-lg sm:leading-8">{ah.subtitulo}</p>

                  {/* Amostra animada: três cartas do teste */}
                  <div className="mt-7 flex items-end justify-center gap-3 sm:gap-4" aria-hidden="true">
                    {["/alem-do-hype-img/f6.jpg", "/alem-do-hype-img/f2.jpg", "/alem-do-hype-img/f7.jpg"].map((src, i) => (
                      <motion.div
                        key={src}
                        className="relative w-[30%] max-w-[9.5rem] overflow-hidden rounded-2xl shadow-2xl ring-2 ring-white/20"
                        initial={{ opacity: 0, y: 30, rotate: 0 }}
                        animate={{ opacity: 1, y: reduz ? 0 : [0, -8, 0], rotate: (i - 1) * 5 }}
                        transition={{ opacity: { delay: 0.15 * i, duration: 0.4 }, y: { delay: 0.6 + 0.3 * i, duration: 3.2, repeat: Infinity, ease: "easeInOut" }, rotate: { delay: 0.15 * i } }}
                      >
                        <img src={src} alt="" width={200} height={200} className="aspect-square w-full object-cover" />
                        <span className="absolute inset-x-0 bottom-0 bg-black/55 py-1 text-center text-xs font-bold text-white">Foto ou IA?</span>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-8 rounded-3xl bg-white/[0.07] p-5 ring-1 ring-white/15 sm:p-6">
                    <p className="flex items-center gap-2 text-sm font-bold text-white">
                      <FlaskConical className="size-4" style={{ color: MINT }} />
                      {estudo.titulo}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-white/75">{estudo.texto}</p>
                    <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => comecar(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-bold transition hover:brightness-105"
                        style={{ backgroundColor: MINT, color: INK }}
                      >
                        {estudo.botaoSim}
                        <ArrowRight className="size-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => comecar(false)}
                        className="inline-flex items-center justify-center rounded-full border border-white/40 px-6 py-3.5 text-base font-bold text-white transition hover:bg-white/10"
                      >
                        {estudo.botaoNao}
                      </button>
                    </div>
                    <p className="mt-3 text-xs leading-5 text-white/60">{estudo.idade}</p>
                    <button type="button" onClick={() => setDetalhes((v) => !v)} aria-expanded={detalhes} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-white/80 underline-offset-2 hover:underline">
                      {estudo.detalhesTitulo}
                      <ChevronDown className={`size-3.5 transition ${detalhes ? "rotate-180" : ""}`} />
                    </button>
                    {detalhes ? (
                      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-5 text-white/70">
                        {estudo.detalhes.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                        <li>
                          Mais em{" "}
                          <Link href="/privacidade" className="font-bold underline">
                            Política de privacidade
                          </Link>
                          .
                        </li>
                      </ul>
                    ) : null}
                  </div>

                  <ul className="mt-6 space-y-2">
                    {ah.promessas.map((p) => (
                      <li key={p} className="flex items-center gap-2 text-sm text-white/80">
                        <ShieldCheck className="size-4 shrink-0" style={{ color: MINT }} />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-xs leading-5 text-white/55">{ah.autora}</p>
                </motion.div>
              ) : null}

              {etapa === "palpite" ? (
                <motion.div key="palpite" {...troca} className="text-center">
                  <h2 className="font-baloo text-3xl font-extrabold text-white sm:text-4xl">{ah.palpite.titulo}</h2>
                  <p className="mt-3 text-base leading-7 text-white/80">{ah.palpite.texto}</p>
                  <div className="mx-auto mt-6 grid max-w-md grid-cols-6 gap-2">
                    {Array.from({ length: 11 }, (_, n) => (
                      <motion.button
                        key={n}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => {
                          setPrevisao(n);
                          setEtapa("abre-bloco");
                        }}
                        className="aspect-square rounded-2xl bg-white/10 font-baloo text-xl font-bold text-white ring-1 ring-white/20 transition hover:bg-white hover:text-[#0f3141]"
                        aria-label={`${n} de 10`}
                      >
                        {n}
                      </motion.button>
                    ))}
                  </div>
                  <p className="mt-5 text-sm text-white/60">{ah.palpite.nota}</p>
                </motion.div>
              ) : null}

              {etapa === "abre-bloco" ? (
                <motion.div key={`abre-${bloco}`} {...troca} className="text-center">
                  <motion.span
                    className="mx-auto flex size-20 items-center justify-center rounded-3xl"
                    style={{ backgroundColor: MINT, color: INK }}
                    initial={reduz ? false : { scale: 0.4, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 12 }}
                  >
                    <Icone className="size-10" />
                  </motion.span>
                  <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em]" style={{ color: MINT }}>
                    Rodada {numeroDoBloco} de {ORDEM_BLOCOS.length}
                  </p>
                  <h2 className="mt-2 font-baloo text-4xl font-extrabold text-white sm:text-5xl">{BLOCOS[bloco].titulo}</h2>
                  <p className="mx-auto mt-3 max-w-md text-base leading-7 text-white/80">{BLOCOS[bloco].instrucao}</p>
                  <button
                    type="button"
                    onClick={() => setEtapa("questao")}
                    className="mt-7 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-base font-bold transition hover:brightness-105"
                    style={{ backgroundColor: MINT, color: INK }}
                  >
                    Vamos lá
                    <ArrowRight className="size-5" />
                  </button>
                </motion.div>
              ) : null}

              {etapa === "questao" && item ? (
                <motion.div key={item.id} {...troca}>
                  <p className="mb-3 flex items-center gap-2 text-sm font-bold text-white/85">
                    <Icone className="size-4" style={{ color: MINT }} />
                    {BLOCOS[bloco].pergunta}
                  </p>
                  <CartaoQuestao item={item} onPronto={() => (inicioQuestao.current = agoraMs())} />
                  <div className="mt-4">
                    {item.bloco === "usar" ? (
                      <div className="space-y-2.5">
                        {item.opcoes.map((o, i) => (
                          <motion.button
                            key={o.texto}
                            type="button"
                            disabled={travado}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => responder(i)}
                            className="block w-full rounded-2xl border-2 border-white/25 bg-white/10 px-4 py-3.5 text-left text-sm font-semibold leading-6 text-white transition hover:border-white hover:bg-white hover:text-[#0f3141] disabled:opacity-60 sm:text-base"
                          >
                            {o.texto}
                          </motion.button>
                        ))}
                      </div>
                    ) : (
                      <BotoesEscala bloco={item.bloco} onResponder={responder} travado={travado} />
                    )}
                  </div>
                </motion.div>
              ) : null}

              {etapa === "fecha-bloco" ? (
                <motion.div key={`fecha-${bloco}`} {...troca} className="text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: MINT }}>
                    {BLOCOS[bloco].titulo}
                  </p>
                  <h2 className="mt-2 font-baloo text-4xl font-extrabold text-white sm:text-5xl">
                    {acertosDoBloco} de {itensDoBloco.length}
                  </h2>
                  <p className="mt-1 text-sm text-white/70">{bloco === "usar" ? "vezes em que você escolheu a saída que rende mais" : "respostas certas nesta rodada"}</p>
                  <div className="mt-5 rounded-3xl bg-white/10 p-3 sm:p-4" style={{ perspective: 800 }}>
                    <Revelacao bloco={bloco} itens={itensDoBloco} respostas={mapaRespostas} />
                  </div>
                  <button
                    type="button"
                    onClick={depoisDoBloco}
                    className="mt-6 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-base font-bold transition hover:brightness-105"
                    style={{ backgroundColor: MINT, color: INK }}
                  >
                    {indice + 1 >= prova.length ? "Quase lá" : "Próxima rodada"}
                    <ArrowRight className="size-5" />
                  </button>
                </motion.div>
              ) : null}

              {etapa === "papel" ? (
                <motion.div key="papel" {...troca}>
                  <h2 className="font-baloo text-3xl font-extrabold text-white sm:text-4xl">{ah.papel.titulo}</h2>
                  <p className="mt-2 text-base leading-7 text-white/80">{ah.papel.texto}</p>
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {PAPEIS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPapel(p.id)}
                        aria-pressed={papel === p.id}
                        className={`rounded-2xl border-2 px-4 py-3.5 text-left text-base font-bold transition ${
                          papel === p.id ? "border-transparent text-[#0f3141]" : "border-white/25 bg-white/10 text-white hover:border-white/60"
                        }`}
                        style={papel === p.id ? { backgroundColor: MINT } : undefined}
                      >
                        {p.rotulo}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-white/55">{ah.papel.nota}</p>

                  {participa ? (
                    <div className="mt-7 rounded-3xl bg-white/[0.07] p-5 ring-1 ring-white/15">
                      <p className="flex items-center gap-2 text-sm font-bold text-white">
                        <FlaskConical className="size-4" style={{ color: MINT }} />
                        {estudo.perfilTitulo}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-white/65">{estudo.perfilTexto}</p>
                      {(Object.keys(PERGUNTAS_ESTUDO) as CampoEstudo[]).map((campo) => (
                        <fieldset key={campo} className="mt-4">
                          <legend className="text-xs font-bold uppercase tracking-[0.12em] text-white/70">{PERGUNTAS_ESTUDO[campo].titulo}</legend>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {PERGUNTAS_ESTUDO[campo].opcoes.map((o) => {
                              const marcado = perfilEstudo[campo] === o;
                              return (
                                <button
                                  key={o}
                                  type="button"
                                  aria-pressed={marcado}
                                  onClick={() => setPerfilEstudo((antes) => ({ ...antes, [campo]: marcado ? undefined : o }))}
                                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${marcado ? "text-[#0f3141]" : "bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20"}`}
                                  style={marcado ? { backgroundColor: MINT } : undefined}
                                >
                                  {o}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>
                      ))}
                      <label className="mt-4 block text-xs font-bold uppercase tracking-[0.12em] text-white/70" htmlFor="ah-uf">
                        Seu estado
                      </label>
                      <select
                        id="ah-uf"
                        value={perfilEstudo.uf ?? ""}
                        onChange={(e) => setPerfilEstudo((antes) => ({ ...antes, uf: e.target.value || undefined }))}
                        className="mt-2 rounded-xl border border-white/25 bg-[#0f3141] px-3 py-2 text-sm text-white"
                      >
                        <option value="">Prefiro não dizer</option>
                        {UFS.map((uf) => (
                          <option key={uf} value={uf}>
                            {uf}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    disabled={!papel}
                    onClick={verResultado}
                    className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-lg font-bold transition hover:brightness-105 disabled:opacity-40 sm:w-auto"
                    style={{ backgroundColor: MINT, color: INK }}
                  >
                    Ver o meu radar
                    <ArrowRight className="size-5" />
                  </button>
                </motion.div>
              ) : null}

              {etapa === "resultado" && resultado ? (
                <motion.div key="resultado" {...troca}>
                  <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: MINT }}>
                    O seu Radar de IA
                  </p>
                  <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
                    <Anel valor={resultado.geral} />
                    <div className="text-center sm:text-left">
                      <h1 className="font-baloo text-4xl font-extrabold leading-tight text-white sm:text-5xl">{PERFIS[resultado.perfil].nome}</h1>
                      <p className="mt-2 text-base leading-7 text-white/80">{PERFIS[resultado.perfil].resumo}</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <Compartilhar resultado={resultado} />
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {etapa === "resultado" && resultado && passo ? (
        <>
          <section className="bg-white">
            <div className="container py-12 sm:py-16">
              <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2 lg:items-start">
                <div className="rounded-3xl border border-slate-200 p-6 sm:p-8">
                  <h2 className="font-baloo text-2xl font-extrabold" style={{ color: INK }}>
                    As quatro dimensões
                  </h2>
                  <div className="mt-4">
                    <Radar dimensoes={resultado.dimensoes} />
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {EIXOS.map((d) => (
                      <li key={d} className="text-sm leading-6 text-slate-600">
                        <strong style={{ color: INK }}>{DIMENSOES[d].rotulo}.</strong> {DIMENSOES[d].oQueMede}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600" data-aviso="retrato-de-momento">
                    {RETRATO_DE_MOMENTO}
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="rounded-3xl border border-slate-200 p-6 sm:p-7">
                    <h2 className="font-baloo text-xl font-extrabold" style={{ color: INK }}>
                      O seu palpite e o resultado
                    </h2>
                    <div className="mt-3 flex items-end gap-6">
                      <div>
                        <p className="font-baloo text-4xl font-extrabold tabular-nums" style={{ color: VIOLETA }}>
                          {previsao ?? "–"}
                          <span className="text-lg text-slate-400"> /10</span>
                        </p>
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">palpite</p>
                      </div>
                      <div>
                        <p className="font-baloo text-4xl font-extrabold tabular-nums" style={{ color: TEAL }}>
                          {acertouDe10}
                          <span className="text-lg text-slate-400"> /10</span>
                        </p>
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">resultado</p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {previsao === null
                        ? ""
                        : previsao - acertouDe10 >= 2
                          ? "O palpite ficou acima do resultado. Acontece muito: julgar o que é de IA é mais difícil do que parece."
                          : acertouDe10 - previsao >= 2
                            ? "Você se saiu melhor do que esperava. Pode confiar um pouco mais no seu olhar."
                            : "Palpite e resultado ficaram próximos: você tem uma boa noção do que sabe."}{" "}
                      Você acertou {resultado.acertos} das {resultado.totalEscala} questões de julgar.
                    </p>
                  </div>

                  <div className="rounded-3xl border border-slate-200 p-6 sm:p-7">
                    <h2 className="font-baloo text-xl font-extrabold" style={{ color: INK }}>
                      Termômetro de certeza
                    </h2>
                    <div className="mt-4 space-y-4">
                      <BarraAcerto rotulo="Quando você disse “com certeza”" acertos={resultado.certeza.acertos} n={resultado.certeza.n} cor={VIOLETA} />
                      <BarraAcerto rotulo="Quando você disse “acho que”" acertos={resultado.duvida.acertos} n={resultado.duvida.n} cor={TEAL} />
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      O ideal é a barra da certeza ficar bem mais cheia do que a da dúvida: sinal de que dá para confiar na sua certeza.
                    </p>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      <strong style={{ color: INK }}>Sua tendência.</strong> {TENDENCIAS[resultado.tendencia]}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-slate-50">
            <div className="container py-12 sm:py-16">
              <div className="mx-auto max-w-5xl">
                <div className="rounded-3xl p-6 text-white sm:p-9" style={{ backgroundColor: INK }}>
                  <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: MINT }}>
                    O seu próximo passo
                  </p>
                  <h2 className="mt-2 font-baloo text-2xl font-extrabold sm:text-3xl">{passo.curso}</h2>
                  <p className="mt-2 max-w-2xl text-base leading-7 text-white/80">{passo.porque}</p>
                  <a
                    href={passo.href}
                    data-cta={`teste-ia-nivel-${passo.nivel}`}
                    className="mt-5 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-bold transition hover:brightness-105"
                    style={{ backgroundColor: MINT, color: INK }}
                  >
                    Ver o nível {passo.nivel}
                    <ArrowRight className="size-5" />
                  </a>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {PORTAS.map((porta) => (
                    <Link
                      key={porta.id}
                      href={porta.href}
                      data-cta={`teste-ia-${porta.id}`}
                      className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      <span className="font-baloo text-lg font-bold" style={{ color: INK }}>
                        {porta.titulo}
                      </span>
                      <span className="mt-1 flex-1 text-sm leading-6 text-slate-600">{porta.texto}</span>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold" style={{ color: TEAL }}>
                        {porta.cta}
                        <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white">
            <div className="container py-12 sm:py-16">
              <div className="mx-auto max-w-3xl">
                <RelatorioCompleto resultado={resultado} itens={prova} respostas={mapaRespostas} papel={papel} canal={canalValido} />
                <div className="mt-8 text-center">
                  <button type="button" onClick={recomecar} className="inline-flex items-center gap-2 text-sm font-bold underline-offset-4 hover:underline" style={{ color: TEAL }}>
                    <RotateCcw className="size-4" />
                    Fazer de novo
                  </button>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : null}
    </GiselleLayout>
  );
}
