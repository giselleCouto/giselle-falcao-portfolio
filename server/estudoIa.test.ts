import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { AH_VERSAO, montarProva } from "../shared/alemDoHype";
import { DDL_ESTUDO_IA, ORIGEM_CONFERENCIA, diaDeBrasilia, estudoIaInputSchema, prepararRegistro, semConferencia } from "./estudoIa";

const base = () => ({
  sid: "3f2b8c1e-5d47-4a9b-9e0c-1a2b3c4d5e6f",
  versao: AH_VERSAO,
  participa: true as const,
  respostas: montarProva(7).map((id) => ({ id, r: 1, t: 2400 })),
});

describe("estudo Além do Hype: gravação anônima", () => {
  it("o servidor cria a tabela com o mesmo SQL da migração 0020", () => {
    const migracao = readFileSync(path.resolve(import.meta.dirname, "../drizzle/0020_daily_hedge_knight.sql"), "utf-8");
    expect(DDL_ESTUDO_IA.trim()).toBe(migracao.replace(/\r\n/g, "\n").trim());
  });

  it("a tabela não tem coluna que identifique a pessoa nem a hora", () => {
    const ddl = DDL_ESTUDO_IA.toLowerCase();
    for (const proibida of ["email", "name", "nome", "phone", "telefone", "ip", "useragent", "createdat", "timestamp", "campaign", "campanha"]) {
      expect(ddl).not.toMatch(new RegExp("`" + proibida + "`|\\b" + proibida + "\\b"));
    }
  });

  it("só aceita quem marcou que participa, na versão atual do teste", () => {
    expect(estudoIaInputSchema.safeParse(base()).success).toBe(true);
    expect(estudoIaInputSchema.safeParse({ ...base(), participa: false }).success).toBe(false);
    expect(estudoIaInputSchema.safeParse({ ...base(), versao: "v0" }).success).toBe(false);
    expect(estudoIaInputSchema.safeParse({ ...base(), faixaEtaria: "menos de 18" }).success).toBe(false);
    expect(estudoIaInputSchema.safeParse({ ...base(), nome: "Fulana", faixaEtaria: "25-34", uf: "MG" }).success).toBe(true);
  });

  it("guarda só o dia de Brasília, o canal e os itens que existem", () => {
    const entrada = estudoIaInputSchema.parse({
      ...base(),
      nome: "Fulana",
      origem: "Instagram",
      respostas: [
        { id: "im1", r: 3, t: 1800 },
        { id: "im1", r: 0, t: 900 },
        { id: "zz9", r: 1, t: 500 },
        { id: "us1", r: 3, t: 4000 },
        { id: "us2", r: 2, t: 4100 },
      ],
    });
    const registro = prepararRegistro(entrada, new Date("2026-12-04T01:30:00Z"))!;
    expect(registro.dia).toBe("2026-12-03");
    expect(registro.origem).toBe("instagram");
    expect(JSON.parse(registro.respostas)).toEqual([
      { id: "im1", r: 3, t: 1800, o: 1 },
      { id: "us2", r: 2, t: 4100, o: 2 },
    ]);
    expect(Object.keys(registro)).not.toContain("nome");
    expect(prepararRegistro(estudoIaInputSchema.parse({ ...base(), origem: "email?c=diag01-maria" }))!.origem).toBeNull();
    expect(prepararRegistro(estudoIaInputSchema.parse({ ...base(), respostas: [{ id: "zz9", r: 1, t: 5 }] }))).toBeNull();
  });

  it("a linha de conferência interna não entra no painel nem na análise", () => {
    const conferencia = prepararRegistro(estudoIaInputSchema.parse({ ...base(), origem: ORIGEM_CONFERENCIA }))!;
    expect(conferencia.origem).toBe(ORIGEM_CONFERENCIA);
    const linhas = [{ origem: "instagram" }, { origem: ORIGEM_CONFERENCIA }, { origem: null }];
    expect(semConferencia(linhas)).toEqual([{ origem: "instagram" }, { origem: null }]);
  });

  it("vira o dia à meia-noite de Brasília", () => {
    expect(diaDeBrasilia(new Date("2026-12-04T02:59:59Z"))).toBe("2026-12-03");
    expect(diaDeBrasilia(new Date("2026-12-04T03:00:00Z"))).toBe("2026-12-04");
  });
});
