import { existsSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  ITENS,
  ORDEM_BLOCOS,
  PLANO,
  TOTAL_ITENS,
  detectar,
  gabarito,
  getItem,
  montarProva,
  pontuar,
  probit,
  type ItemEscala,
  type Resposta,
} from "@shared/alemDoHype";
import { BLOCOS, DIMENSOES, PERFIS, PORTAS, ah, estudo, faixaGeral, proximoPasso, relatorio, textoCompartilhar } from "./alemDoHypeData";

const escala = ITENS.filter((i): i is ItemEscala => i.bloco !== "usar");

/** Responde a prova inteira: certo/errado e com/sem certeza, conforme as funções. */
function responder(semente: number, certo: (i: number) => boolean, certeza: (i: number) => boolean): Resposta[] {
  return montarProva(semente).map((id, i) => {
    const item = getItem(id)!;
    if (item.bloco === "usar") {
      const alvo = certo(i) ? 1 : 0;
      return { id, r: item.opcoes.findIndex((o) => (o.pontos === 1 ? 1 : 0) === alvo && (alvo === 1 || o.pontos === 0)), t: 3000 };
    }
    const dizSinal = certo(i) ? item.sinal : !item.sinal;
    return { id, r: dizSinal ? (certeza(i) ? 3 : 2) : certeza(i) ? 0 : 1, t: 2000 };
  });
}

describe("Além do Hype: banco de itens", () => {
  it("cada bloco de detecção tem metade sinal e metade ruído, em pares do mesmo tema", () => {
    for (const bloco of ["imagem", "texto", "mito", "conferir"] as const) {
      const doBloco = escala.filter((i) => i.bloco === bloco);
      expect(doBloco.filter((i) => i.sinal).length).toBe(doBloco.length / 2);
    }
    for (const tema of ["gato", "prato", "praia", "rua"]) {
      const par = ITENS.filter((i) => i.bloco === "imagem" && i.tema === tema);
      expect(par.map((i) => i.bloco === "imagem" && i.sinal).sort()).toEqual([false, true]);
    }
    for (const genero of ["cronica-cidade", "cronica-festa", "poema"]) {
      const par = ITENS.filter((i) => i.bloco === "texto" && i.genero === genero);
      expect(par.map((i) => i.bloco === "texto" && i.sinal).sort()).toEqual([false, true]);
    }
  });

  it("nome do arquivo e descrição da imagem não entregam a resposta, e o arquivo existe", () => {
    for (const item of ITENS) {
      if (item.bloco !== "imagem") continue;
      // A pasta das imagens não pode ter o nome de uma rota do teste: em
      // produção o servidor redirecionaria /teste-ia para a pasta /teste-ia/.
      expect(item.arquivo).toMatch(/^\/alem-do-hype-img\/f\d\.jpg$/);
      expect(item.alt.toLowerCase()).not.toMatch(/\bia\b|gerad|foto|real|artificial/);
      expect(existsSync(path.resolve(import.meta.dirname, "../../public", "." + item.arquivo))).toBe(true);
    }
  });

  it("toda alternativa de 'usar' tem uma única melhor saída", () => {
    for (const item of ITENS) {
      if (item.bloco !== "usar") continue;
      expect(item.opcoes.filter((o) => o.pontos === 1)).toHaveLength(1);
    }
  });

  it("o gabarito exportado para o estudo cobre todos os itens e não leva os textos", () => {
    const g = gabarito();
    expect(g.map((i) => i.id)).toEqual(ITENS.map((i) => i.id));
    expect(JSON.stringify(g)).not.toMatch(/"(explicacao|frase|texto|resposta|situacao)":/);
  });
});

describe("Além do Hype: sorteio da prova", () => {
  it("a mesma semente monta a mesma prova, com 23 itens na ordem das rodadas", () => {
    expect(TOTAL_ITENS).toBe(23);
    expect(montarProva(42)).toEqual(montarProva(42));
    expect(montarProva(42)).not.toEqual(montarProva(43));
    for (const semente of [1, 2, 3, 99, 2 ** 31 - 1]) {
      const prova = montarProva(semente).map((id) => getItem(id)!);
      expect(new Set(prova.map((i) => i.id)).size).toBe(TOTAL_ITENS);
      expect(prova.map((i) => i.bloco).filter((b, i, a) => b !== a[i - 1])).toEqual(ORDEM_BLOCOS);
      for (const bloco of ["imagem", "texto", "mito", "conferir"] as const) {
        const doBloco = prova.filter((i): i is ItemEscala => i.bloco === bloco);
        expect(doBloco).toHaveLength(PLANO[bloco]);
        expect(doBloco.filter((i) => i.sinal)).toHaveLength(PLANO[bloco] / 2);
      }
    }
  });

  it("o rodízio usa o banco inteiro ao longo das provas", () => {
    const vistos = new Set<string>();
    for (let s = 0; s < 60; s++) montarProva(s).forEach((id) => vistos.add(id));
    expect(vistos.size).toBe(ITENS.length);
  });
});

describe("Além do Hype: pontuação", () => {
  it("inversa da normal e d′ batem com valores conhecidos", () => {
    expect(probit(0.975)).toBeCloseTo(1.96, 2);
    expect(probit(0.5)).toBeCloseTo(0, 6);
    // 5 acertos em 6 sinais e 1 alarme em 6 ruídos, com a correção log-linear
    const d = detectar(5, 6, 1, 6);
    expect(d.dPrime).toBeCloseTo(probit(5.5 / 7) - probit(1.5 / 7), 6);
    expect(d.criterio).toBeCloseTo(0, 6);
    expect(detectar(6, 6, 6, 6).criterio).toBeLessThan(-1); // diz "IA" para tudo
    expect(detectar(0, 6, 0, 6).criterio).toBeGreaterThan(1); // diz "pessoa" para tudo
  });

  it("tudo certo com certeza = 100 e radar ligado", () => {
    const r = pontuar(responder(5, () => true, () => true));
    expect(r.geral).toBe(100);
    expect(r.dimensoes).toEqual({ reconhecer: 100, entender: 100, conferir: 100, usar: 100 });
    expect(r.acertos).toBe(20);
    expect(r.totalEscala).toBe(20);
    expect(r.perfil).toBe("ligado");
    expect(r.tendencia).toBe("equilibrada");
    expect(r.deteccao.dPrime).toBeGreaterThan(2);
  });

  it("os quatro perfis saem do acerto e do uso da certeza", () => {
    expect(pontuar(responder(5, () => true, () => false)).perfil).toBe("discreto");
    expect(pontuar(responder(5, () => false, () => true)).perfil).toBe("apressado");
    expect(pontuar(responder(5, (i) => i % 2 === 0, () => false)).perfil).toBe("ajuste");
    // acerta bastante, mas metade das certezas está errada
    const r = pontuar(responder(5, (i) => i % 4 !== 0, (i) => i % 4 === 0 || i % 4 === 1));
    expect(r.acertos / r.totalEscala).toBeGreaterThanOrEqual(0.7);
    expect(r.perfil).toBe("apressado");
  });

  it("quem chama tudo de IA aparece como 'desconfia', e o contrário como 'confia'", () => {
    const tudo = (r: number) => montarProva(9).map((id) => ({ id, r: getItem(id)!.bloco === "usar" ? 0 : r, t: 1000 }));
    expect(pontuar(tudo(3)).tendencia).toBe("desconfia");
    expect(pontuar(tudo(0)).tendencia).toBe("confia");
    expect(pontuar(tudo(3)).dimensoes.reconhecer).toBe(50);
  });
});

describe("Além do Hype: textos e próximo passo", () => {
  it("os textos falam em 23 respostas e seguem as regras do lançamento", () => {
    expect(ah.subtitulo).toContain(`${TOTAL_ITENS} toques`);
    expect(relatorio.texto).toContain(`${TOTAL_ITENS} respostas`);
    const tudo = JSON.stringify({ ah, estudo, BLOCOS, DIMENSOES, PERFIS, PORTAS, relatorio, ITENS }).toLowerCase();
    expect(tudo).not.toContain("diploma");
    expect(tudo).not.toContain("reconhecido pelo mec");
    expect(tudo).not.toMatch(/tomar o seu emprego|garant(e|ia) de emprego|sal[aá]rio de/);
  });

  it("o papel e a nota decidem o nível sugerido", () => {
    expect(proximoPasso("dia-a-dia", 50).nivel).toBe(1);
    expect(proximoPasso("dia-a-dia", 80).nivel).toBe(2);
    expect(proximoPasso("trabalho", 40).nivel).toBe(1);
    expect(proximoPasso("trabalho", 70).nivel).toBe(2);
    expect(proximoPasso("ensino", 70).nivel).toBe(2);
    expect(proximoPasso("lidero", 40).nivel).toBe(2);
    expect(proximoPasso("lidero", 70).nivel).toBe(3);
    expect(proximoPasso(null, 10).href).toBe("/nivel#nivel-1");
  });

  it("o lead leva só a faixa da nota, e o texto de compartilhar leva o link de amigos", () => {
    expect([10, 45, 79, 80].map(faixaGeral)).toEqual(["abaixo de 40", "entre 40 e 59", "entre 60 e 79", "80 ou mais"]);
    const r = pontuar(responder(5, () => true, () => true));
    expect(textoCompartilhar(r)).toContain("https://www.coutofalcao.com/teste-ia/amigos");
    expect(textoCompartilhar(r)).toContain("Radar ligado");
  });
});
