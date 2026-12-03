// Estudo "Além do Hype" (/painel/estudo-ia) — página protegida da Giselle.
// Mostra quantas pessoas participaram do estudo e baixa as respostas anônimas
// para a análise (uma linha por resposta, com o gabarito ao lado). Mesma chave
// do Painel do Funil (DIGEST_TOKEN), validada no servidor; página noindex.

import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Download, FlaskConical, KeyRound, LogOut, RefreshCw } from "lucide-react";
import { pontuar } from "@shared/alemDoHype";
import { trpc } from "@/lib/trpc";
import { PERFIS } from "@/lib/alemDoHypeData";
import { Cartao, KEY_STORAGE, Tile } from "./GisellePainel";
import { baixarCsv } from "./estudantesUtil";

export default function GiselleEstudoIA() {
  const [chave, setChave] = useState<string>(() => {
    try {
      return localStorage.getItem(KEY_STORAGE) ?? "";
    } catch {
      return "";
    }
  });
  const [entrada, setEntrada] = useState("");
  const consulta = trpc.estudoIa.exportar.useQuery({ token: chave }, { enabled: Boolean(chave), retry: false, refetchOnWindowFocus: false });

  const entrar = (e: React.FormEvent) => {
    e.preventDefault();
    const k = entrada.trim();
    if (!k) return;
    try {
      localStorage.setItem(KEY_STORAGE, k);
    } catch {
      /* sem armazenamento local: a chave vale só nesta visita */
    }
    setChave(k);
  };
  const sair = () => {
    try {
      localStorage.removeItem(KEY_STORAGE);
    } catch {
      /* nada a limpar */
    }
    setChave("");
  };

  const dados = consulta.data;
  const resumo = useMemo(() => {
    if (!dados) return null;
    const atuais = dados.tentativas.filter((t) => t.versao === dados.versaoAtual);
    const notas = atuais.map((t) => pontuar(t.respostas));
    const media = (v: number[]) => (v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0);
    const porPerfil = new Map<string, number>();
    for (const n of notas) porPerfil.set(n.perfil, (porPerfil.get(n.perfil) ?? 0) + 1);
    const porOrigem = new Map<string, number>();
    for (const t of atuais) porOrigem.set(t.origem ?? "direto", (porOrigem.get(t.origem ?? "direto") ?? 0) + 1);
    return {
      total: dados.total,
      primeiras: atuais.filter((t) => !t.repetida).length,
      geral: media(notas.map((n) => n.geral)),
      reconhecer: media(notas.map((n) => n.dimensoes.reconhecer)),
      porPerfil: Array.from(porPerfil.entries()).sort((a, b) => b[1] - a[1]),
      porOrigem: Array.from(porOrigem.entries()).sort((a, b) => b[1] - a[1]),
    };
  }, [dados]);

  const baixarRespostas = () => {
    if (!dados) return;
    const chaveItem = new Map(dados.gabarito.map((g) => [g.id, g] as const));
    const linhas: (string | number | null)[][] = [
      ["sid", "versao", "dia", "dispositivo", "origem", "repetida", "previsao", "papel", "faixaEtaria", "escolaridade", "usoIa", "area", "uf", "duracaoMs", "item", "bloco", "dimensao", "sinal", "resposta", "tempoMs", "ordem", "pontos"],
    ];
    for (const t of dados.tentativas) {
      for (const r of t.respostas) {
        const g = chaveItem.get(r.id);
        if (!g) continue;
        const sinal = "sinal" in g ? (g.sinal ? 1 : 0) : null;
        const pontos = "pontos" in g ? (g.pontos?.[r.r] ?? 0) : (r.r >= 2) === (sinal === 1) ? 1 : 0;
        linhas.push([t.sid, t.versao, t.dia, t.dispositivo, t.origem, t.repetida ? 1 : 0, t.previsao, t.papel, t.faixaEtaria, t.escolaridade, t.usoIa, t.area, t.uf, t.duracaoMs, r.id, g.bloco, g.dimensao, sinal, r.r, r.t, r.o, pontos]);
      }
    }
    baixarCsv(`estudo-alem-do-hype-${new Date().toISOString().slice(0, 10)}.csv`, linhas);
  };

  if (!chave || consulta.error) {
    return (
      <div className="giselle-light flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <form onSubmit={entrar} className="w-full max-w-sm space-y-4 rounded-3xl border border-slate-200 bg-white p-7">
          <p className="flex items-center gap-2 font-baloo text-xl font-bold text-[#1a1333]">
            <KeyRound className="size-5 text-[#6b21a8]" />
            Estudo Além do Hype
          </p>
          <p className="text-sm leading-6 text-slate-600">Digite a chave do painel para ver as participações e baixar as respostas anônimas.</p>
          {consulta.error ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{consulta.error.message || "Chave inválida."}</p> : null}
          <input
            type="password"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            placeholder="Chave do painel"
            autoComplete="off"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-[#6b21a8]"
          />
          <button type="submit" disabled={!entrada.trim()} className="w-full rounded-full bg-[#1a1333] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
            Entrar
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="giselle-light min-h-screen bg-slate-50">
      <div className="container space-y-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 font-baloo text-2xl font-extrabold text-[#1a1333]">
              <FlaskConical className="size-6 text-[#6b21a8]" />
              Estudo Além do Hype
            </p>
            <p className="text-sm text-slate-500">
              Respostas anônimas de quem aceitou participar em{" "}
              <Link href="/teste-ia" className="font-bold text-[#6b21a8] underline">
                /teste-ia
              </Link>
              . Versão atual do teste: {dados?.versaoAtual ?? "…"}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => consulta.refetch()} className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700">
              <RefreshCw className={`size-4 ${consulta.isFetching ? "animate-spin" : ""}`} />
              Atualizar
            </button>
            <button type="button" onClick={baixarRespostas} disabled={!dados?.total} className="inline-flex items-center gap-2 rounded-full bg-[#1a1333] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
              <Download className="size-4" />
              Baixar respostas (CSV)
            </button>
            <Link href="/painel" className="inline-flex items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700">
              Painel
            </Link>
            <button type="button" onClick={sair} className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700">
              <LogOut className="size-4" />
              Sair
            </button>
          </div>
        </div>

        {!resumo ? (
          <p className="text-sm text-slate-500">Carregando…</p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Tile rotulo="Participações" valor={String(resumo.total)} detalhe="todas as versões" />
              <Tile rotulo="Primeira vez" valor={String(resumo.primeiras)} detalhe="sem repetição no mesmo aparelho" />
              <Tile rotulo="Nota geral média" valor={`${resumo.geral}`} detalhe="de 100, versão atual" />
              <Tile rotulo="Reconhecer (média)" valor={`${resumo.reconhecer}`} detalhe="50 = acaso" />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <Cartao titulo="Perfis" icone={FlaskConical}>
                {resumo.porPerfil.length === 0 ? (
                  <p className="text-sm text-slate-500">Ainda sem participações.</p>
                ) : (
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {resumo.porPerfil.map(([perfil, n]) => (
                      <li key={perfil} className="flex justify-between gap-3">
                        <span>{PERFIS[perfil as keyof typeof PERFIS]?.nome ?? perfil}</span>
                        <span className="font-bold tabular-nums">{n}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Cartao>
              <Cartao titulo="Canal de chegada" icone={FlaskConical}>
                {resumo.porOrigem.length === 0 ? (
                  <p className="text-sm text-slate-500">Ainda sem participações.</p>
                ) : (
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {resumo.porOrigem.map(([origem, n]) => (
                      <li key={origem} className="flex justify-between gap-3">
                        <span>{origem}</span>
                        <span className="font-bold tabular-nums">{n}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Cartao>
            </div>
            <p className="text-xs leading-5 text-slate-500">
              O arquivo tem uma linha por resposta: o código da tentativa (sorteado, sem ligação com o cadastro), o dia, as respostas de perfil, o item, a resposta (0 a 3 na escala de certeza, ou a alternativa escolhida) e o tempo em milissegundos. O
              roteiro de análise está em estudo-alem-do-hype/, na pasta de trabalho.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
