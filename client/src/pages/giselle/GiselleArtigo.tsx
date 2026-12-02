import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import GiselleLayout from "@/components/giselle/GiselleLayout";
import { artigoPorSlug, artigos, dataBR, type BlocoArtigo } from "@/lib/artigos";

// Página de artigo (/artigos/<slug>) e índice (/artigos). Conteúdo em lib/artigos.ts.

const INK = "#0f3141";
const TEAL = "#078aa7";

function Bloco({ b }: { b: BlocoArtigo }) {
  if ("h2" in b)
    return (
      <h2 className="mt-10 font-baloo text-2xl font-bold sm:text-3xl" style={{ color: INK }}>
        {b.h2}
      </h2>
    );
  if ("ul" in b)
    return (
      <ul className="mt-4 list-disc space-y-2 pl-6 text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">
        {b.ul.map((li) => (
          <li key={li}>{li}</li>
        ))}
      </ul>
    );
  if ("destaque" in b)
    return (
      <p
        className="mt-6 rounded-2xl border-l-4 bg-[#eef8f9] p-5 text-base font-semibold leading-7 sm:text-lg"
        style={{ borderColor: TEAL, color: INK }}
      >
        {b.destaque}
      </p>
    );
  return <p className="mt-4 text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">{b.p}</p>;
}

function Indice() {
  useEffect(() => {
    document.title = "Artigos | Giselle Falcão";
  }, []);
  return (
    <GiselleLayout>
      <section className="container max-w-3xl py-12 sm:py-16">
        <h1 className="font-baloo text-4xl font-bold" style={{ color: INK }}>
          Artigos
        </h1>
        <p className="mt-3 text-slate-600">Dados e IA no trabalho, sem hype, com fonte.</p>
        <ul className="mt-8 space-y-6">
          {artigos.map((a) => (
            <li key={a.slug}>
              <Link href={`/artigos/${a.slug}`} className="font-baloo text-xl font-bold hover:underline" style={{ color: TEAL }}>
                {a.titulo}
              </Link>
              <p className="mt-1 text-sm text-slate-600">{a.resumo}</p>
            </li>
          ))}
        </ul>
      </section>
    </GiselleLayout>
  );
}

export default function GiselleArtigo({ slug }: { slug?: string }) {
  const artigo = slug ? artigoPorSlug(slug) : undefined;

  useEffect(() => {
    if (artigo) document.title = `${artigo.titulo} | Giselle Falcão`;
  }, [artigo]);

  if (!slug) return <Indice />;
  if (!artigo)
    return (
      <GiselleLayout>
        <section className="container max-w-3xl py-16">
          <p>Artigo não encontrado.</p>
          <Link href="/artigos" className="font-semibold" style={{ color: TEAL }}>
            Ver todos os artigos
          </Link>
        </section>
      </GiselleLayout>
    );

  return (
    <GiselleLayout>
      <article className="container max-w-3xl py-10 sm:py-16">
        <Link href="/artigos" className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: TEAL }}>
          Artigos
        </Link>
        <h1 className="mt-3 font-baloo text-3xl font-bold leading-tight sm:text-5xl" style={{ color: INK }}>
          {artigo.titulo}
        </h1>
        <p className="mt-4 text-lg leading-8 text-slate-600">{artigo.resumo}</p>
        <div className="mt-6 flex items-center gap-3 border-y border-slate-200 py-4">
          <img src="/brand/giselle-retrato-3.jpg" alt="Giselle Falcão" className="size-12 rounded-full object-cover" />
          <p className="text-sm leading-6 text-slate-600">
            <Link href="/giselle/sobre" className="font-bold" style={{ color: INK }}>
              Giselle Falcão
            </Link>
            , doutora pelo CEFET-MG
            <br />
            {dataBR(artigo.publicado)} · {artigo.leitura} de leitura
          </p>
        </div>

        {artigo.blocos.map((b, i) => (
          <Bloco key={i} b={b} />
        ))}

        <h2 className="mt-12 font-baloo text-2xl font-bold sm:text-3xl" style={{ color: INK }}>
          Perguntas frequentes
        </h2>
        <dl className="mt-4 space-y-5">
          {artigo.faq.map((f) => (
            <div key={f.q}>
              <dt className="font-bold" style={{ color: INK }}>
                {f.q}
              </dt>
              <dd className="mt-1 leading-7 text-slate-700">{f.a}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 rounded-[2rem] p-6 sm:p-8" style={{ backgroundColor: INK }}>
          <p className="leading-7 text-slate-200">{artigo.fecho.texto}</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {artigo.fecho.links.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#61e8bf] px-5 py-3 text-sm font-bold"
                style={{ color: INK }}
              >
                {label}
                <ArrowRight className="size-4" />
              </Link>
            ))}
          </div>
        </div>

        <h2 className="mt-12 text-sm font-bold uppercase tracking-[0.15em] text-slate-500">Fontes</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {artigo.fontes.map((f) => (
            <li key={f.url}>
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="hover:underline" style={{ color: TEAL }}>
                {f.nome}
              </a>
            </li>
          ))}
        </ul>
      </article>
    </GiselleLayout>
  );
}
