import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { CheckCircle2, Download, ExternalLink, FileSpreadsheet, FileText, Loader2, Play, Share2, Youtube } from "lucide-react";
import { toast } from "sonner";
import GiselleLayout from "@/components/giselle/GiselleLayout";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { trackEvent } from "@/lib/eventos";
import { getAttribution } from "@/lib/tracking";
import { trpc } from "@/lib/trpc";
import {
  FLUENTE_CANAIS,
  PERFIL_NAO_PERGUNTADO,
  condicaoPrimeiraTurmaAtiva,
  fluente,
  kitPdfUrl,
  materialDoLink,
  materiaisEpisodio,
  validarKit,
  type MaterialEpisodio,
  type CampoKit,
  type FluenteCanal,
} from "@/lib/fluenteData";
import { fluenteCompleto } from "@/lib/fluenteCompletoData";
import { precoAtual, turma01 } from "@/lib/turma01Data";

// Página do Kit de Letramento Fluente em IA — destino dos anúncios e das
// descrições da série (YouTube, Instagram, LinkedIn, TikTok). Conteúdo em
// lib/fluenteData.ts. O lead vai para lead_contacts (leads.submit), com a
// origem do canal da rota (/fluente/<canal>) ou do ?src= do link.

// Paleta NOKAHI EDU (a mesma do PDF do kit)
const INK = "#0f3141";
const TEAL = "#078aa7";
const MINT = "#61e8bf";

const STORAGE_KEY = "fluente.kit.v1";

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

const inputClass =
  "w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm text-[#0f3141] placeholder:text-slate-400 focus:border-[#078aa7] focus:outline-none";

function jaBaixou(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function lembrarDownload() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* sem armazenamento local — a pessoa só preenche de novo na próxima visita */
  }
}

function compartilhar() {
  const url = "https://www.coutofalcao.com/fluente";
  const texto = "Kit de Letramento Fluente em IA (grátis): 5 ferramentas para usar IA com critério no trabalho.";
  if (typeof navigator !== "undefined" && navigator.share) {
    navigator.share({ title: "Kit de Letramento Fluente em IA", text: texto, url }).catch(() => {});
    return;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, "_blank", "noopener,noreferrer");
}

function MaterialDoEpisodio({ m, destaque }: { m: MaterialEpisodio; destaque: boolean }) {
  return (
    <div
      className={`mt-6 rounded-2xl p-5 text-left ${destaque ? "border-2 border-[#61e8bf] bg-[#0f3141]" : "border border-slate-200 bg-white"}`}
    >
      <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: destaque ? MINT : TEAL }}>
        Material do {m.ep}
      </p>
      <p className={`mt-1 font-baloo text-lg font-bold ${destaque ? "text-white" : ""}`} style={destaque ? undefined : { color: INK }}>
        {m.titulo}
      </p>
      <p className={`mt-1 text-sm leading-6 ${destaque ? "text-slate-300" : "text-slate-600"}`}>{m.texto}</p>
      <div className="mt-4 grid gap-2">
        {m.arquivos.map((a) => (
          <a
            key={a.href}
            href={a.href}
            download
            data-cta={`material-${m.c}-${a.tipo.toLowerCase()}`}
            onClick={() => trackEvent(`material-${m.c}`)}
            className={`inline-flex items-center justify-between gap-3 rounded-full px-5 py-3 text-sm font-bold transition hover:brightness-110 ${
              destaque ? "bg-white text-[#0f3141]" : "text-white"
            }`}
            style={destaque ? undefined : { backgroundColor: INK }}
          >
            <span className="inline-flex items-center gap-2">
              {a.tipo === "PDF" ? <FileText className="size-4" /> : <FileSpreadsheet className="size-4" />}
              {a.rotulo}
            </span>
            <span className="text-xs font-semibold opacity-70">{a.tipo}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

function KitLiberado({ pdf, materialEp }: { pdf: string; materialEp?: MaterialEpisodio }) {
  const condicao = condicaoPrimeiraTurmaAtiva();
  const preco = precoAtual(fluenteCompleto.precos);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[2rem] bg-white p-7 text-center shadow-[0_18px_60px_rgba(15,49,65,0.25)] sm:p-9"
    >
      <CheckCircle2 className="mx-auto size-11" style={{ color: TEAL }} />
      <h2 className="mt-4 font-baloo text-2xl font-bold" style={{ color: INK }}>
        Seu kit está pronto
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600">
        São 7 páginas para imprimir ou preencher na tela. Comece pela autoavaliação: leva 2 minutos.
      </p>
      <a
        href={pdf}
        download
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-bold text-white transition hover:brightness-110"
        style={{ backgroundColor: INK }}
      >
        <Download className="size-4" />
        Baixar o Kit (PDF)
      </a>
      <a
        href={pdf}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
        style={{ color: TEAL }}
      >
        Abrir no navegador
        <ExternalLink className="size-3.5" />
      </a>
      {/* Material de cada episódio: o do link (?c=ep04) primeiro e em destaque */}
      {[...(materialEp ? [materialEp] : []), ...materiaisEpisodio.filter((m) => m !== materialEp)].map((m) => (
        <MaterialDoEpisodio key={m.c} m={m} destaque={m === materialEp} />
      ))}
      <div className="mt-6 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-2">
        <a
          href={fluente.youtube}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#078aa7]"
        >
          <Youtube className="size-4 text-red-600" />
          Assistir à série
        </a>
        <button
          type="button"
          onClick={compartilhar}
          className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#078aa7]"
        >
          <Share2 className="size-4" style={{ color: TEAL }} />
          Mandar para o time
        </button>
      </div>
      {/* Próximo passo depois do download: o curso, com preço visível e sem pressão */}
      <div className="mt-6 rounded-2xl bg-[#eef8f9] p-5 text-left">
        <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: TEAL }}>
          Quer ir além do kit?
        </p>
        <p className="mt-2 font-baloo text-lg font-bold" style={{ color: INK }}>
          {fluenteCompleto.nome}
        </p>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          O kit é o começo. No curso você aprofunda cada página, com aulas curtas. {fluenteCompleto.emResumo}. A turma
          começa em {turma01.inicio}.
        </p>
        <p className="mt-2 text-sm font-bold" style={{ color: INK }}>
          {preco.avista} à vista ou {preco.parcelado}
          {condicao ? ` · condição de primeira turma até ${turma01.fimCondicao}` : ""}
        </p>
        <Link
          href="/fluente-completo?src=kit&c=pos-download"
          data-cta="kit-conhecer-curso"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition hover:brightness-110"
          style={{ backgroundColor: TEAL }}
        >
          Conhecer o curso
        </Link>
      </div>
    </motion.div>
  );
}

function FormularioKit({ canal, onLiberado }: { canal?: FluenteCanal; onLiberado: () => void }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [erros, setErros] = useState<Partial<Record<CampoKit, string>>>({});

  const mutation = trpc.leads.submit.useMutation({
    onSuccess: () => {
      trackEvent("form-ok");
      lembrarDownload();
      onLiberado();
    },
    onError: (error) => {
      trackEvent("form-falha");
      toast.error(error.message || "Não foi possível enviar. Tente novamente.");
    },
  });

  const limparErro = (campo: CampoKit) => setErros((atual) => (atual[campo] ? { ...atual, [campo]: undefined } : atual));

  // Formulário curto (nome e e-mail) e sem validação nativa (noValidate): o
  // navegador de alguns apps bloqueia o envio sem mostrar o motivo. Aqui o aviso
  // aparece escrito, embaixo do campo.
  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const encontrados = validarKit({ nome, email });
    const primeiro = (["nome", "email"] as CampoKit[]).find((c) => encontrados[c]);
    if (primeiro) {
      setErros(encontrados);
      trackEvent("form-erro", primeiro);
      toast.error(encontrados[primeiro]);
      document.getElementById(`fk-${primeiro}`)?.focus();
      return;
    }
    setErros({});
    const attribution = getAttribution();
    mutation.mutate({
      route: "/fluente",
      persona: PERFIL_NAO_PERGUNTADO,
      name: nome,
      email,
      interest: "Kit Fluente em IA",
      message: "Pediu o Kit de Letramento Fluente em IA pelo formulário curto (nome e e-mail).",
      source: canal ?? attribution.source ?? "fluente",
      campaign: attribution.campaign ?? "kit-letramento",
      howFound: canal ?? attribution.source ?? "",
    });
  };

  return (
    <form
      onSubmit={enviar}
      noValidate
      className="space-y-4 rounded-[2rem] bg-white p-6 shadow-[0_18px_60px_rgba(15,49,65,0.25)] sm:p-9"
    >
      <div>
        <p className="font-baloo text-xl font-bold" style={{ color: INK }}>
          Receba o kit grátis
        </p>
        <p className="mt-1 text-sm text-slate-500">Só nome e e-mail. O download libera na hora, aqui mesmo.</p>
      </div>
      <div>
        <label className="block text-sm font-bold" style={{ color: INK }} htmlFor="fk-nome">
          Seu nome
        </label>
        <input
          id="fk-nome"
          required
          maxLength={160}
          autoComplete="given-name"
          enterKeyHint="next"
          aria-invalid={erros.nome ? true : undefined}
          aria-describedby={erros.nome ? "fk-nome-erro" : undefined}
          className={`mt-1.5 ${inputClass} ${erros.nome ? "border-red-500" : ""}`}
          value={nome}
          onChange={(e) => {
            setNome(e.target.value);
            limparErro("nome");
          }}
        />
        {erros.nome ? (
          <p id="fk-nome-erro" className="mt-1.5 text-sm font-semibold text-red-600">
            {erros.nome}
          </p>
        ) : null}
      </div>
      <div>
        <label className="block text-sm font-bold" style={{ color: INK }} htmlFor="fk-email">
          Seu e-mail
        </label>
        <input
          id="fk-email"
          required
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          enterKeyHint="send"
          maxLength={320}
          aria-invalid={erros.email ? true : undefined}
          aria-describedby={erros.email ? "fk-email-erro" : undefined}
          className={`mt-1.5 ${inputClass} ${erros.email ? "border-red-500" : ""}`}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            limparErro("email");
          }}
        />
        {erros.email ? (
          <p id="fk-email-erro" className="mt-1.5 text-sm font-semibold text-red-600">
            {erros.email}
          </p>
        ) : null}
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
            Liberando...
          </>
        ) : (
          <>
            <Download className="size-4" />
            Quero o kit grátis
          </>
        )}
      </button>
      <p className="text-xs leading-5 text-slate-500">
        Ao pedir o kit, você autoriza a Giselle Falcão e a NOKAHI EDU a enviar e-mails sobre a série e os cursos, conforme a{" "}
        <Link href="/privacidade" className="font-semibold hover:underline" style={{ color: TEAL }}>
          Política de Privacidade
        </Link>
        . Dá para sair a qualquer momento.
      </p>
    </form>
  );
}

/** Vídeo vertical (9:16) que cabe na tela com o botão de fechar embaixo */
function larguraDoVideo() {
  if (typeof window === "undefined") return 360;
  return Math.round(Math.min(((window.innerHeight - 90) * 9) / 16, window.innerWidth - 24, 420));
}

/** Cartão compacto no topo: abre o vídeo da Giselle numa janela, sem tirar o formulário do lugar */
function VideoDoKit() {
  const [aberto, setAberto] = useState(false);
  const v = fluente.video;
  return (
    <>
      <button
        type="button"
        data-cta="kit-video"
        onClick={() => setAberto(true)}
        className="mt-5 flex w-full max-w-md items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] p-2 pr-4 text-left transition hover:bg-white/[0.12]"
      >
        <span className="relative h-16 w-12 flex-none overflow-hidden rounded-xl bg-black">
          <img src={v.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
          <span className="absolute inset-0 grid place-items-center bg-black/35">
            <Play className="h-5 w-5 fill-white text-white" />
          </span>
        </span>
        <span>
          <span className="block text-sm font-bold text-white">{v.chamada}</span>
          <span className="mt-0.5 block text-xs text-slate-300">{v.sub}</span>
        </span>
      </button>
      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent
          showCloseButton={false}
          style={{ width: larguraDoVideo() }}
          className="max-w-none gap-3 border-0 bg-transparent p-0 shadow-none sm:max-w-none"
        >
          <DialogTitle className="sr-only">{v.titulo}</DialogTitle>
          {aberto && (
            <video
              controls
              autoPlay
              playsInline
              preload="metadata"
              poster={v.poster}
              onEnded={() => trackEvent("kit-video-fim")}
              className="block aspect-[9/16] h-auto w-full rounded-2xl bg-black"
            >
              <source src={v.src} type="video/mp4" />
            </video>
          )}
          <DialogClose asChild>
            <button
              type="button"
              className="mx-auto rounded-full px-6 py-2.5 text-sm font-bold"
              style={{ backgroundColor: MINT, color: INK }}
            >
              Fechar e pedir o kit
            </button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function GiselleFluente({ canal }: { canal?: string }) {
  const canalValido = FLUENTE_CANAIS.includes(canal as FluenteCanal) ? (canal as FluenteCanal) : undefined;
  const [liberado, setLiberado] = useState(() => jaBaixou());
  const pdf = useMemo(() => kitPdfUrl(), []);
  const primeiraTurma = condicaoPrimeiraTurmaAtiva();
  const materialEp = useMemo(
    () => (typeof window === "undefined" ? undefined : materialDoLink(new URLSearchParams(window.location.search).get("c"))),
    [],
  );

  return (
    <GiselleLayout>
      {/* Hero com o formulário à direita (acima da dobra no desktop) */}
      <section className="relative overflow-hidden" style={{ backgroundColor: INK }}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_80%,rgba(97,232,191,0.22),transparent_45%),radial-gradient(circle_at_10%_10%,rgba(17,175,200,0.18),transparent_40%)]" />
        <div className="container relative grid gap-6 py-8 sm:gap-10 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ duration: 0.3 }}>
            <p className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: MINT }}>
              {fluente.selo} · Material gratuito
            </p>
            <h1 className="mt-3 font-baloo text-4xl font-bold leading-[1.05] text-white sm:mt-5 sm:text-5xl">
              Use IA com <span style={{ color: MINT }}>critério</span>, não só com pressa.
            </h1>
            <p className="mt-3 max-w-xl text-base leading-7 text-slate-300 sm:mt-5 sm:text-lg sm:leading-8">{fluente.sub}</p>
            {materialEp && (
              <p className="mt-4 max-w-xl rounded-2xl border border-[#61e8bf]/40 bg-white/5 px-4 py-3 text-sm leading-6 text-slate-200">
                <b style={{ color: MINT }}>Veio do {materialEp.ep}?</b> {materialEp.titulo}: {materialEp.texto.charAt(0).toLowerCase()}
                {materialEp.texto.slice(1)} {liberado ? "Já está liberado, junto com o kit." : "Libera junto com o kit, no mesmo formulário."}
              </p>
            )}
            {!liberado && <VideoDoKit />}
            {/* No celular a lista fica só em "Por dentro do kit", para o formulário subir */}
            <ol className="mt-7 hidden space-y-2.5 lg:block">
              {fluente.entregaveis.map((e) => (
                <li key={e.n} className="flex items-center gap-3 border-b border-white/10 pb-2.5 text-sm text-slate-200">
                  <span className="w-6 font-bold" style={{ color: MINT }}>
                    {e.n}
                  </span>
                  <span className="flex-1">{e.titulo}</span>
                  <span className="text-xs uppercase tracking-wider text-slate-400">{e.ep}</span>
                </li>
              ))}
            </ol>
          </motion.div>
          <div id="kit" className="scroll-mt-24">
            {liberado ? (
              <KitLiberado pdf={pdf} materialEp={materialEp} />
            ) : (
              <FormularioKit canal={canalValido} onLiberado={() => setLiberado(true)} />
            )}
          </div>
        </div>
      </section>

      {/* O que vem no kit, com a página de verdade */}
      <section className="container py-14 sm:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: TEAL }}>
          Por dentro do kit
        </p>
        <h2 className="mt-3 max-w-2xl font-baloo text-3xl font-bold sm:text-4xl" style={{ color: INK }}>
          Uma página por episódio, para usar no trabalho
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {fluente.entregaveis.map((e, i) => (
            <motion.figure
              key={e.n}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="flex flex-col"
            >
              <img
                src={e.imagem}
                alt={`Página do kit: ${e.titulo}`}
                loading="lazy"
                width={452}
                height={640}
                className="w-full rounded-2xl border border-slate-200 shadow-[0_10px_30px_rgba(15,49,65,0.10)]"
              />
              <figcaption className="mt-3">
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: TEAL }}>
                  {e.n} · {e.ep}
                </p>
                <p className="mt-1 text-sm font-bold" style={{ color: INK }}>
                  {e.titulo}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{e.texto}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-start gap-4 rounded-3xl bg-[#eef8f9] p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-6 text-slate-700">
            <FileText className="mr-1.5 inline size-4" style={{ color: TEAL }} />
            {fluente.porQueAgora}
          </p>
          <a
            href="#kit"
            onClick={(ev) => {
              ev.preventDefault();
              document.getElementById("kit")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
            style={{ backgroundColor: INK }}
          >
            <Download className="size-4" />
            {liberado ? "Baixar o kit" : "Quero o kit grátis"}
          </a>
        </div>
      </section>

      {/* Mande para 3 pessoas + quem preparou */}
      <section className="border-y border-slate-200/70 bg-white">
        <div className="container grid gap-10 py-14 sm:py-16 lg:grid-cols-2">
          <div>
            <h2 className="font-baloo text-2xl font-bold" style={{ color: INK }}>
              Mande para 3 pessoas
            </h2>
            <div className="mt-6 grid gap-3">
              {fluente.mandePara.map((m) => (
                <div key={m.quem} className="rounded-2xl border border-slate-200 px-5 py-4">
                  <p className="text-sm font-bold" style={{ color: INK }}>
                    {m.quem}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500">{m.porque}</p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={compartilhar}
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold hover:underline"
              style={{ color: TEAL }}
            >
              <Share2 className="size-4" />
              Compartilhar esta página
            </button>
          </div>
          <div className="flex items-start gap-5">
            <img
              src="/brand/giselle-retrato-3.jpg"
              alt="Giselle Couto Falcão"
              loading="lazy"
              className="size-24 shrink-0 rounded-3xl object-cover"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: TEAL }}>
                Quem preparou este kit
              </p>
              <p className="mt-2 font-baloo text-xl font-bold" style={{ color: INK }}>
                {fluente.autora.nome}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{fluente.autora.texto}</p>
              <a
                href={fluente.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold hover:underline"
                style={{ color: TEAL }}
              >
                <Youtube className="size-4 text-red-600" />
                A série Fluente em IA no YouTube
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Próximo passo, sem pressão */}
      <section className="container py-14 sm:py-16">
        <div className="rounded-[2rem] p-8 text-white sm:p-10" style={{ backgroundColor: INK }}>
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: MINT }}>
            {fluente.proximoPasso.titulo}
          </p>
          <h2 className="mt-3 font-baloo text-2xl font-bold sm:text-3xl">{fluente.proximoPasso.nome}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">{fluente.proximoPasso.texto}</p>
          <ul className="mt-5 space-y-2 text-sm text-slate-200">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" style={{ color: MINT }} />
              {fluente.proximoPasso.certificado}
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" style={{ color: MINT }} />
              {fluente.proximoPasso.turma}
            </li>
            {primeiraTurma ? (
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" style={{ color: MINT }} />
                {fluente.proximoPasso.condicao}
              </li>
            ) : null}
          </ul>
        </div>
      </section>
    </GiselleLayout>
  );
}
