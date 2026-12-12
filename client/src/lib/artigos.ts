// Artigos do site (rota /artigos/<slug>). O mesmo conteúdo alimenta a página
// (GiselleArtigo.tsx) e o snapshot para robôs (scripts/prerender.ts), então o
// que a pessoa lê é exatamente o que o Google e os assistentes de IA leem.
//
// Regras de texto: nunca "reconhecido pelo MEC" para curso lato sensu; o certo
// é "certificado emitido por instituição credenciada pelo MEC". Fato com fonte.

export type BlocoArtigo =
  | { h2: string }
  | { p: string }
  | { ul: string[] }
  | { destaque: string };

export type Artigo = {
  slug: string;
  titulo: string;
  /** Linha fina abaixo do título e meta description */
  resumo: string;
  publicado: string; // AAAA-MM-DD
  atualizado?: string;
  leitura: string;
  blocos: BlocoArtigo[];
  faq: Array<{ q: string; a: string }>;
  fontes: Array<{ nome: string; url: string }>;
  /** Fecho com o curso relacionado (link natural, não página de venda disfarçada) */
  fecho: { texto: string; links: Array<[string, string]> };
};

export const artigos: Artigo[] = [
  {
    slug: "como-saber-se-uma-pos-em-ia-e-reconhecida",
    titulo: "Como saber se uma pós em IA é reconhecida (e o que checar antes de pagar)",
    resumo:
      "MBA, especialização, extensão e curso livre não são a mesma coisa. Veja como conferir no e-MEC, quantas horas uma pós precisa ter e as 5 perguntas que eu faria antes de assinar qualquer matrícula.",
    publicado: "2026-12-02",
    leitura: "6 min",
    blocos: [
      {
        p: "Toda semana aparece uma pós nova em inteligência artificial. Umas são ótimas, outras são um curso curto com nome de MBA. E muita gente boa me pergunta a mesma coisa: “Giselle, essa pós é reconhecida?”",
      },
      {
        p: "A dúvida é justa. Quem vai investir alguns milhares de reais e um ano de noites e fins de semana quer ter certeza de que o certificado vale. Então vou te mostrar como eu confiro, do jeito mais simples que eu conheço. Vale para qualquer curso, inclusive para o MBA em que eu dou aula.",
      },
      { h2: "Primeiro: “reconhecida pelo MEC” não é bem assim" },
      {
        p: "No Brasil, quem é credenciada pelo MEC é a instituição (a faculdade, o centro universitário ou a universidade), não cada pós-graduação. A especialização, que inclui os cursos chamados de MBA, é um curso lato sensu. Ela vale como especialização quando o certificado é emitido por uma instituição credenciada pelo MEC e o curso segue as regras nacionais.",
      },
      {
        destaque:
          "Frase certa para procurar no site do curso: “certificado emitido pela [nome da instituição], instituição credenciada pelo MEC”. Se aparecer só “reconhecido pelo MEC”, sem dizer qual instituição emite o certificado, pergunte.",
      },
      { h2: "Como conferir no e-MEC em 2 minutos" },
      {
        ul: [
          "Entre em emec.mec.gov.br (é o cadastro oficial do MEC).",
          "Na consulta avançada, procure pelo nome da instituição que emite o certificado, não pelo nome da escola que vende o curso.",
          "Veja se ela aparece como credenciada e para qual modalidade: presencial, a distância (EAD) ou as duas. Uma pós 100% on-line precisa de instituição credenciada para EAD.",
          "Se quiser ir além, no próprio e-MEC dá para consultar os cursos de especialização que a instituição informou.",
        ],
      },
      {
        p: "Muitas pós são vendidas por uma escola ou plataforma e certificadas por uma instituição parceira. Isso é comum e legítimo. O que importa é quem assina o certificado, e isso precisa estar escrito com clareza antes da matrícula.",
      },
      { h2: "MBA, especialização, extensão e curso livre: qual é qual" },
      {
        ul: [
          "Especialização (inclui o MBA): pós-graduação lato sensu, com no mínimo 360 horas, para quem já tem graduação. Certificado emitido por instituição credenciada.",
          "Curso de extensão universitária: oferecido por uma instituição de ensino superior, com carga horária menor. Cada instituição define se pede graduação concluída. Não é pós-graduação, mas tem certificado da instituição.",
          "Curso livre: não é regulado pelo MEC. Pode ser excelente para aprender uma habilidade rápida, mas não vale como pós.",
        ],
      },
      {
        p: "Nenhum é melhor que o outro. Depende do que você precisa: um título de especialista, um aprendizado rápido para o trabalho de amanhã ou uma base para decidir melhor.",
      },
      { h2: "As 5 perguntas que eu faria antes de pagar" },
      {
        ul: [
          "Quem emite o certificado? Procure essa instituição no e-MEC.",
          "Tem 360 horas ou mais? Abaixo disso, não é especialização (pode ser extensão ou curso livre, o que também tem valor, só não é a mesma coisa).",
          "Quem dá aula já fez isso na prática? Peça o nome dos professores e procure o que cada um já entregou. A regra nacional pede que pelo menos 30% do corpo docente tenha mestrado ou doutorado.",
          "Você sai com algo pronto para usar? Um plano, um projeto, um caso da sua empresa. Certificado sozinho não muda o seu trabalho.",
          "Qual é o preço total? Some matrícula, parcelas e juros, e peça o valor final por escrito antes de assinar.",
        ],
      },
      { h2: "Sinais de alerta" },
      {
        ul: [
          "Promessa de “diploma reconhecido pelo MEC” sem dizer qual instituição emite o certificado.",
          "“MBA” de poucas semanas ou de 40, 60, 100 horas.",
          "Professores sem nome, ou só com “especialistas do mercado”.",
          "Pressão para fechar hoje, com contagem regressiva que reinicia toda vez que você entra no site.",
        ],
      },
      { h2: "E uma pós em IA precisa de programação?" },
      {
        p: "Depende do seu papel. Quem vai construir modelos precisa programar. Quem vai decidir onde a IA entra no negócio, quanto investir e como cuidar dos riscos precisa de outra coisa: critério. Saber perguntar, medir o antes e o depois e reconhecer quando um projeto não vai se pagar. Para essa pessoa, uma pós sem programação faz todo o sentido, desde que tenha conteúdo prático e professores que já fizeram o que ensinam.",
      },
    ],
    faq: [
      {
        q: "Pós-graduação em IA precisa ser reconhecida pelo MEC?",
        a: "Quem precisa ser credenciada pelo MEC é a instituição que emite o certificado. A especialização (lato sensu, inclusive os cursos chamados de MBA) vale quando o certificado é emitido por instituição credenciada e o curso tem no mínimo 360 horas.",
      },
      {
        q: "Como consultar se uma faculdade é credenciada pelo MEC?",
        a: "No site oficial emec.mec.gov.br, na consulta avançada, buscando pelo nome da instituição que emite o certificado. Para curso on-line, confira se o credenciamento inclui a modalidade a distância (EAD).",
      },
      {
        q: "Qual é a diferença entre MBA e especialização?",
        a: "No Brasil, o MBA é um curso de especialização lato sensu. As regras são as mesmas: no mínimo 360 horas, para quem tem graduação, com certificado emitido por instituição credenciada pelo MEC.",
      },
      {
        q: "Curso de extensão em IA vale como pós-graduação?",
        a: "Não. A extensão universitária tem certificado da instituição, mas não é pós-graduação. Ela é útil para aprender um tema específico em menos tempo. Algumas pedem graduação concluída, outras não: confira a regra de cada curso antes de se inscrever.",
      },
    ],
    fontes: [
      { nome: "Resolução CNE/CES nº 1, de 6 de abril de 2018 (cursos de especialização; DOU de 9/4/2018, Seção 1, p. 43)", url: "https://anec.org.br/wp-content/uploads/2021/08/RESOLUCAO-No-1-DE-6-DE-ABRIL-DE-2018.pdf" },
      { nome: "Cadastro e-MEC de instituições e cursos", url: "https://emec.mec.gov.br" },
    ],
    fecho: {
      texto:
        "Eu dou aula no MBA Executivo em Estratégia de IA e Transformação Empresarial, da NOKAHI EDU com a Anhanguera. Se quiser ver as 5 respostas sobre ele, está tudo na página do curso: 380 h em 12 meses, 100% on-line, sem programação, com certificado de especialização emitido pela Anhanguera, instituição credenciada pelo MEC. E se o seu momento pede algo mais curto, existe a extensão Do Dado ao Valor.",
      links: [
        ["Ver o MBA Executivo em Estratégia de IA", "/mba?src=artigo&c=pos-reconhecida"],
        ["Ver a extensão Do Dado ao Valor (40 h)", "/do-dado-ao-valor?src=artigo&c=pos-reconhecida"],
      ],
    },
  },
];

export function artigoPorSlug(slug: string): Artigo | undefined {
  return artigos.find((a) => a.slug === slug);
}

export function dataBR(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}
