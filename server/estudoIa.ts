// Estudo "Além do Hype": grava e exporta as respostas anônimas do teste
// /alem-do-hype (só de quem escolheu participar). Nada aqui identifica a
// pessoa: sem nome, e-mail, IP ou navegador, e só o dia (sem hora).

import { desc, sql } from "drizzle-orm";
import { z } from "zod";
import { estudoIaRespostas } from "../drizzle/schema";
import { AH_VERSAO, PAPEIS, PERGUNTAS_ESTUDO, TOTAL_ITENS, UFS, gabarito, getItem } from "../shared/alemDoHype";
import { getDb } from "./db";

/**
 * O MySQL do Railway só aceita conexão pela rede interna, então o próprio
 * servidor cria a tabela na primeira vez que precisa (seguro de repetir).
 * Mesmo SQL da migração drizzle/0020_daily_hedge_knight.sql (um teste garante).
 */
export const DDL_ESTUDO_IA = `CREATE TABLE IF NOT EXISTS \`estudo_ia_respostas\` (
	\`id\` int AUTO_INCREMENT NOT NULL,
	\`sid\` varchar(36) NOT NULL,
	\`versao\` varchar(24) NOT NULL,
	\`dia\` varchar(10) NOT NULL,
	\`dispositivo\` varchar(16),
	\`origem\` varchar(64),
	\`repetida\` boolean NOT NULL DEFAULT false,
	\`previsao\` int,
	\`papel\` varchar(24),
	\`faixaEtaria\` varchar(16),
	\`escolaridade\` varchar(32),
	\`usoIa\` varchar(32),
	\`area\` varchar(32),
	\`uf\` varchar(2),
	\`duracaoMs\` int,
	\`respostas\` text NOT NULL,
	CONSTRAINT \`estudo_ia_respostas_id\` PRIMARY KEY(\`id\`),
	CONSTRAINT \`estudo_ia_respostas_sid_unique\` UNIQUE(\`sid\`),
	KEY \`estudo_ia_respostas_dia_idx\` (\`dia\`)
);`;

let tabelaPronta: Promise<void> | null = null;
async function garantirTabela() {
  const db = await getDb();
  if (!db) return;
  tabelaPronta ??= db.execute(sql.raw(DDL_ESTUDO_IA)).then(() => undefined);
  try {
    await tabelaPronta;
  } catch (erro) {
    tabelaPronta = null;
    throw erro;
  }
}

const opcoes = (campo: keyof typeof PERGUNTAS_ESTUDO) => PERGUNTAS_ESTUDO[campo].opcoes as readonly string[];
const umaDe = (lista: readonly string[]) => z.string().refine((v) => lista.includes(v)).optional();

/** Canal de origem: só letras, números e traço (nunca o código de campanha, que pode ser de uma pessoa só). */
const CANAL = /^[a-z0-9][a-z0-9_-]{0,31}$/;

export const estudoIaInputSchema = z.object({
  /** UUID sorteado no navegador a cada tentativa. */
  sid: z.string().uuid(),
  versao: z.literal(AH_VERSAO),
  /** A pessoa marcou que aceita participar do estudo e que tem 18 anos ou mais. */
  participa: z.literal(true),
  dispositivo: z.enum(["celular", "computador"]).optional(),
  origem: z.string().trim().toLowerCase().max(32).optional(),
  repetida: z.boolean().optional(),
  previsao: z.number().int().min(0).max(10).optional(),
  papel: umaDe(PAPEIS.map((p) => p.id)),
  faixaEtaria: umaDe(opcoes("faixaEtaria")),
  escolaridade: umaDe(opcoes("escolaridade")),
  usoIa: umaDe(opcoes("usoIa")),
  area: umaDe(opcoes("area")),
  uf: umaDe(UFS),
  duracaoMs: z.number().int().min(0).max(6 * 60 * 60 * 1000).optional(),
  respostas: z
    .array(
      z.object({
        id: z.string().min(2).max(8),
        r: z.number().int().min(0).max(3),
        t: z.number().int().min(0).max(30 * 60 * 1000),
      }),
    )
    .min(1)
    .max(TOTAL_ITENS),
});
export type EstudoIaInput = z.infer<typeof estudoIaInputSchema>;

/** Dia de hoje em Brasília, "AAAA-MM-DD" (a hora não é guardada). */
export function diaDeBrasilia(agora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);
}

/**
 * Deixa só o que o estudo guarda: itens que existem no banco, sem repetição,
 * com a ordem em que foram respondidos. Devolve null se não sobrar nada.
 */
export function prepararRegistro(input: EstudoIaInput, agora = new Date()) {
  const vistos = new Set<string>();
  const respostas = input.respostas
    .filter((r) => {
      const item = getItem(r.id);
      if (!item || vistos.has(r.id)) return false;
      if (item.bloco === "usar" && r.r >= item.opcoes.length) return false;
      vistos.add(r.id);
      return true;
    })
    .map((r, ordem) => ({ id: r.id, r: r.r, t: r.t, o: ordem + 1 }));
  if (respostas.length === 0) return null;
  const origem = input.origem && CANAL.test(input.origem) ? input.origem : null;
  return {
    sid: input.sid,
    versao: input.versao,
    dia: diaDeBrasilia(agora),
    dispositivo: input.dispositivo ?? null,
    origem,
    repetida: input.repetida ?? false,
    previsao: input.previsao ?? null,
    papel: input.papel ?? null,
    faixaEtaria: input.faixaEtaria ?? null,
    escolaridade: input.escolaridade ?? null,
    usoIa: input.usoIa ?? null,
    area: input.area ?? null,
    uf: input.uf ?? null,
    duracaoMs: input.duracaoMs ?? null,
    respostas: JSON.stringify(respostas),
  };
}

export async function registrarRespostaEstudo(input: EstudoIaInput) {
  const registro = prepararRegistro(input);
  if (!registro) return { gravado: false } as const;
  const db = await getDb();
  if (!db) throw new Error("Database not available for study responses");
  await garantirTabela();
  // Mesmo sid de novo (toque duplo, nova tentativa de envio): não duplica.
  await db
    .insert(estudoIaRespostas)
    .values(registro)
    .onDuplicateKeyUpdate({ set: { sid: sql`sid` } });
  return { gravado: true } as const;
}

/**
 * Origem usada só para conferir, depois de uma publicação, que a gravação no
 * banco funciona. Essas linhas ficam fora do painel e do arquivo da análise.
 */
export const ORIGEM_CONFERENCIA = "conferencia-interna";

/** Tira as linhas de conferência interna: não são respostas de participantes. */
export function semConferencia<T extends { origem: string | null }>(linhas: T[]): T[] {
  return linhas.filter((l) => l.origem !== ORIGEM_CONFERENCIA);
}

/** Tudo o que a análise precisa: gabarito, versão e uma linha por tentativa. */
export async function exportarEstudo() {
  const db = await getDb();
  if (!db) return null;
  await garantirTabela();
  const linhas = semConferencia(await db.select().from(estudoIaRespostas).orderBy(desc(estudoIaRespostas.id)));
  return {
    versaoAtual: AH_VERSAO,
    gabarito: gabarito(),
    total: linhas.length,
    // O id interno não sai: a ordem das linhas é embaralhada dentro de cada dia.
    tentativas: linhas
      .map(({ id: _id, respostas, ...resto }) => ({ ...resto, respostas: JSON.parse(respostas) as { id: string; r: number; t: number; o: number }[] }))
      .sort((a, b) => (a.dia === b.dia ? a.sid.localeCompare(b.sid) : a.dia < b.dia ? 1 : -1)),
  };
}
