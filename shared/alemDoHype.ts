// Teste "Além do Hype" (/alem-do-hype, rota curta /teste-ia): banco de itens,
// sorteio da prova e pontuação. Fica em shared/ porque o servidor exporta o
// gabarito junto com as respostas anônimas do estudo (a análise não depende do
// código do site).
//
// Como o teste mede:
// - Quatro blocos são de detecção, respondidos numa escala de 4 pontos que
//   junta resposta e certeza em um toque: 0 = certeza de "ruído", 1 = acho que
//   "ruído", 2 = acho que "sinal", 3 = certeza de "sinal". O "sinal" de cada
//   bloco é: imagem/texto = feito por IA; mito = a frase é mito; conferir = a
//   resposta da IA tem erro.
// - O bloco "usar" é de julgamento de situação, com pontos por alternativa.
//
// Origem de cada estímulo (o que é de IA e o que é de gente, com data, autor,
// licença e link): docs/alem-do-hype/proveniencia.md. Não troque um estímulo
// sem atualizar aquele arquivo e a AH_VERSAO: a versão vai gravada em cada
// resposta do estudo.

export const AH_VERSAO = "v1-2026-12";

export type Dimensao = "reconhecer" | "entender" | "conferir" | "usar";
export type Bloco = "imagem" | "texto" | "mito" | "conferir" | "usar";

interface ItemBase {
  id: string;
  bloco: Bloco;
  /** Comentário do gabarito (só aparece no relatório completo). */
  explicacao: string;
}

export interface ItemImagem extends ItemBase {
  bloco: "imagem";
  /** true = gerada por IA. */
  sinal: boolean;
  arquivo: string;
  /** Descrição neutra para leitor de tela: não entrega a resposta. */
  alt: string;
  tema: "gato" | "prato" | "praia" | "rua";
}

export interface ItemTexto extends ItemBase {
  bloco: "texto";
  /** true = escrito por IA. */
  sinal: boolean;
  texto: string;
  /** Gênero do par (cada gênero tem um texto de pessoa e um de IA). */
  genero: "cronica-cidade" | "cronica-festa" | "poema";
  /** Quem escreveu, mostrado depois da resposta. */
  autoria: string;
}

export interface ItemMito extends ItemBase {
  bloco: "mito";
  /** true = a frase é mito. */
  sinal: boolean;
  frase: string;
}

export interface ItemConferir extends ItemBase {
  bloco: "conferir";
  /** true = a resposta da IA tem erro. */
  sinal: boolean;
  /** Texto de apoio, quando a pergunta é sobre um texto. */
  contexto?: string;
  pergunta: string;
  resposta: string;
}

export interface ItemUsar extends ItemBase {
  bloco: "usar";
  situacao: string;
  /** Pontos de cada alternativa (0 a 1); a melhor vale 1. */
  opcoes: { texto: string; pontos: number }[];
}

export type ItemEscala = ItemImagem | ItemTexto | ItemMito | ItemConferir;
export type Item = ItemEscala | ItemUsar;

export const DIMENSAO_DO_BLOCO: Record<Bloco, Dimensao> = {
  imagem: "reconhecer",
  texto: "reconhecer",
  mito: "entender",
  conferir: "conferir",
  usar: "usar",
};

/** Rótulos da escala de cada bloco, na ordem 0..3. */
export const ESCALA: Record<Exclude<Bloco, "usar">, { ruido: string; sinal: string; botoes: [string, string, string, string] }> = {
  imagem: {
    ruido: "Foto de câmera",
    sinal: "Feita por IA",
    botoes: ["Com certeza é foto", "Acho que é foto", "Acho que é IA", "Com certeza é IA"],
  },
  texto: {
    ruido: "Escrito por pessoa",
    sinal: "Escrito por IA",
    botoes: ["Com certeza foi pessoa", "Acho que foi pessoa", "Acho que foi IA", "Com certeza foi IA"],
  },
  mito: {
    ruido: "Fato",
    sinal: "Mito",
    botoes: ["Com certeza é fato", "Acho que é fato", "Acho que é mito", "Com certeza é mito"],
  },
  conferir: {
    ruido: "Resposta certa",
    sinal: "Tem erro",
    botoes: ["Com certeza está certa", "Acho que está certa", "Acho que tem erro", "Com certeza tem erro"],
  },
};

const IA_IMAGEM =
  "Imagem gerada por IA em 3 de dezembro de 2026, a partir de uma frase que descrevia a cena. Nada nela denuncia a origem: luz, textura e enquadramento são plausíveis. Olhar com atenção ajuda cada vez menos; o que resolve é saber de onde a imagem veio.";

export const ITENS: Item[] = [
  // ---------------------------------------------------------------- imagens
  {
    id: "im1",
    bloco: "imagem",
    sinal: true,
    arquivo: "/alem-do-hype-img/f1.jpg",
    alt: "Gato rajado deitado no parapeito de uma janela, com sol entrando.",
    tema: "gato",
    explicacao: IA_IMAGEM,
  },
  {
    id: "im2",
    bloco: "imagem",
    sinal: false,
    arquivo: "/alem-do-hype-img/f2.jpg",
    alt: "Gato laranja e branco em pé no parapeito de uma janela com vidro molhado.",
    tema: "gato",
    explicacao:
      "Foto de 2019, de 0x0077BE, publicada no Wikimedia Commons em domínio público (CC0). Foco imperfeito e enquadramento torto são comuns em foto de verdade, mas a IA já imita isso também.",
  },
  {
    id: "im3",
    bloco: "imagem",
    sinal: false,
    arquivo: "/alem-do-hype-img/f3.jpg",
    alt: "Prato branco com carne grelhada, ovo e tomate picado, segurado por uma mão.",
    tema: "prato",
    explicacao:
      "Foto de 2017, de Eduardo Roda Lopes (Unsplash, CC0, via Wikimedia Commons). Foto profissional de verdade pode parecer perfeita demais. Capricho não é sinal de IA.",
  },
  {
    id: "im4",
    bloco: "imagem",
    sinal: true,
    arquivo: "/alem-do-hype-img/f4.jpg",
    alt: "Prato com arroz, feijão, bife, ovo frito e salada sobre uma mesa de madeira.",
    tema: "prato",
    explicacao: IA_IMAGEM,
  },
  {
    id: "im5",
    bloco: "imagem",
    sinal: false,
    arquivo: "/alem-do-hype-img/f5.jpg",
    alt: "Praia com coqueiros, sombra na areia e mar azul ao fundo.",
    tema: "praia",
    explicacao:
      "Foto de 2016, de Anders Wideskott (Unsplash, CC0, via Wikimedia Commons). Cores fortes e céu limpo existem fora da IA: muita foto real de viagem é assim.",
  },
  {
    id: "im6",
    bloco: "imagem",
    sinal: true,
    arquivo: "/alem-do-hype-img/f6.jpg",
    alt: "Praia com coqueiro inclinado sobre a areia, ondas e céu com nuvens.",
    tema: "praia",
    explicacao: IA_IMAGEM,
  },
  {
    id: "im7",
    bloco: "imagem",
    sinal: true,
    arquivo: "/alem-do-hype-img/f7.jpg",
    alt: "Rua de pedra com casas coloniais coloridas e portas de madeira.",
    tema: "rua",
    explicacao: IA_IMAGEM,
  },
  {
    id: "im8",
    bloco: "imagem",
    sinal: false,
    arquivo: "/alem-do-hype-img/f8.jpg",
    alt: "Fachadas coloniais coloridas com janelas gradeadas em uma rua asfaltada.",
    tema: "rua",
    explicacao:
      "Foto de 2007, de Wilfredo Rodríguez, da Calle Carabobo, em Maracaibo, Venezuela (Wikimedia Commons, CC0). As cores parecem exageradas, e são reais.",
  },

  // ----------------------------------------------------------------- textos
  {
    id: "tx1",
    bloco: "texto",
    sinal: false,
    genero: "cronica-cidade",
    texto:
      "Tudo se transforma, tudo varia — o amor, o ódio, o egoísmo. Hoje é mais amargo o riso, mais dolorosa a ironia. Os séculos passam, deslizam, levando as coisas fúteis e os acontecimentos notáveis. Só persiste e fica, legado das gerações cada vez maior, o amor da rua.",
    autoria: "João do Rio, em “A rua” (A alma encantadora das ruas, 1908)",
    explicacao:
      "Trecho de João do Rio, publicado em 1908 (ortografia atualizada). O ritmo de lista e o fecho de efeito, que hoje muita gente associa a texto de IA, já eram recurso de cronista há mais de cem anos.",
  },
  {
    id: "tx2",
    bloco: "texto",
    sinal: true,
    genero: "cronica-cidade",
    texto:
      "A cidade acorda antes de nós. Quando abrimos a janela, o padeiro já passou, o bonde já rangeu na curva e o jornal já envelheceu sobre a mesa. Nada disso se repete, e no entanto tudo volta: a pressa, o pregão, o mesmo sol nos telhados. Só a esquina guarda memória de quem passou.",
    autoria: "Uma IA, em dezembro de 2026, imitando uma crônica do começo do século XX",
    explicacao:
      "Escrito por uma IA em dezembro de 2026, com o pedido de imitar uma crônica antiga. Vocabulário de época não prova idade: estilo é exatamente o que a IA copia melhor.",
  },
  {
    id: "tx3",
    bloco: "texto",
    sinal: false,
    genero: "cronica-festa",
    texto:
      "O carnaval é a expressão da nossa alegria. O ruído, o barulho, o tantã espancam a tristeza que há nas nossas almas, atordoam-nos e nos enche de prazer. Todos nós vivemos para o carnaval.",
    autoria: "Lima Barreto, na crônica “O morcego” (Correio da Noite, 1915)",
    explicacao:
      "Trecho de Lima Barreto, publicado no Correio da Noite em 2 de janeiro de 1915. Repare no “nos enche”, que um revisor trocaria por “nos enchem”: deslize assim é mais comum em gente do que em máquina, mas sozinho não prova nada.",
  },
  {
    id: "tx4",
    bloco: "texto",
    sinal: true,
    genero: "cronica-festa",
    texto:
      "A festa de São João é a desforra da nossa canseira. A sanfona, a fogueira, o milho assado afugentam o cuidado que nos pesa nos ombros e nos devolvem o riso. Todos esperamos por junho.",
    autoria: "Uma IA, em dezembro de 2026, imitando uma crônica do começo do século XX",
    explicacao:
      "Escrito por uma IA em dezembro de 2026, com o pedido de seguir o molde de uma crônica de 1915. A estrutura é a mesma do texto de Lima Barreto, e isso basta para confundir.",
  },
  {
    id: "tx5",
    bloco: "texto",
    sinal: false,
    genero: "poema",
    texto: "E é tudo sempre o mesmo, eternamente...\nO mesmo lago plácido, dormente...\nE os dias, sempre os mesmos, a correr...",
    autoria: "Florbela Espanca, no soneto “Tédio” (Livro de Mágoas, 1919)",
    explicacao:
      "Últimos versos do soneto “Tédio”, de Florbela Espanca, de 1919. Repetição de palavras e reticências são marcas dela, e também o tipo de padrão que uma IA reproduz com facilidade.",
  },
  {
    id: "tx6",
    bloco: "texto",
    sinal: true,
    genero: "poema",
    texto: "E a tarde cai, sem pressa, sobre a rua...\nA mesma luz cansada, a mesma lua...\nE eu fico, à espera do que não vem mais...",
    autoria: "Uma IA, em dezembro de 2026, imitando um soneto do começo do século XX",
    explicacao:
      "Escrito por uma IA em dezembro de 2026. Rima, métrica e melancolia saem prontas: forma bem-feita deixou de ser prova de autoria humana.",
  },

  // ------------------------------------------------------------ fato ou mito
  {
    id: "mt1",
    bloco: "mito",
    sinal: true,
    frase: "Toda resposta de um chatbot de IA passa por uma checagem de fatos antes de aparecer para você.",
    explicacao:
      "Mito. Um modelo de linguagem escreve prevendo a continuação mais provável do texto. Alguns produtos fazem busca na internet, mas nenhum confere cada afirmação, e os próprios fabricantes avisam que a resposta pode conter erro.",
  },
  {
    id: "mt2",
    bloco: "mito",
    sinal: false,
    frase: "Uma IA pode dar uma resposta errada com o mesmo tom seguro de uma resposta certa.",
    explicacao:
      "Fato. O tom do texto não acompanha a qualidade da informação. Segurança e fluência são estilo; acerto é outra coisa, e só a conferência mostra.",
  },
  {
    id: "mt3",
    bloco: "mito",
    sinal: true,
    frase: "Se um detector de IA diz que um texto foi escrito por IA, pode confiar: esses detectores não erram.",
    explicacao:
      "Mito. Detectores erram nos dois sentidos. Em julho de 2023 a OpenAI tirou do ar o seu próprio detector por baixa precisão, e um estudo publicado na revista Patterns (Liang e colegas, 2023) mostrou detectores acusando de “IA” textos de pessoas que escreviam em inglês como segunda língua.",
  },
  {
    id: "mt4",
    bloco: "mito",
    sinal: false,
    frase: "A mesma pergunta, feita duas vezes à mesma IA, pode receber respostas diferentes.",
    explicacao:
      "Fato. Na maioria dos produtos há um sorteio controlado na escolha das palavras. Por isso vale perguntar de novo e comparar: se as respostas se contradizem, é sinal para conferir.",
  },
  {
    id: "mt5",
    bloco: "mito",
    sinal: true,
    frase: "Quando a IA cita um artigo com autor, revista e ano, é porque o artigo existe.",
    explicacao:
      "Mito. Referência inventada é um erro conhecido. Em 2023, nos Estados Unidos, advogados foram multados por levar a um juiz decisões que não existiam, geradas por um chatbot (caso Mata v. Avianca). Referência só vale depois de aberta e lida.",
  },
  {
    id: "mt6",
    bloco: "mito",
    sinal: false,
    frase: "Uma IA treinada com textos escritos por pessoas pode repetir preconceitos que estavam nesses textos.",
    explicacao:
      "Fato. O modelo aprende os padrões do material de treino, inclusive os injustos. Por isso resultado de IA sobre pessoas (currículo, crédito, nota) pede revisão humana.",
  },

  // -------------------------------------------------------- confia ou confere
  {
    id: "cf1",
    bloco: "conferir",
    sinal: true,
    pergunta: "Um produto de R$ 200 teve 20% de desconto. Depois, o preço com desconto subiu 20%. Quanto ele custa agora?",
    resposta: "Custa R$ 200 de novo. O desconto de 20% e o aumento de 20% se anulam.",
    explicacao:
      "Tem erro. Com 20% de desconto o preço vai a R$ 160. O aumento de 20% é sobre R$ 160, ou seja, R$ 32. Preço final: R$ 192. A resposta soa lógica, e é por soar lógica que passa.",
  },
  {
    id: "cf2",
    bloco: "conferir",
    sinal: false,
    contexto:
      "A reunião de pais será na quinta-feira, dia 12, às 19h, no auditório. Quem não puder ir pode pedir a ata na secretaria até sexta.",
    pergunta: "Resuma o aviso em uma linha.",
    resposta: "Reunião de pais na quinta (12), às 19h, no auditório; quem faltar pode pedir a ata na secretaria até sexta.",
    explicacao:
      "Está certa. Dia, hora, lugar e prazo batem com o aviso, e nada foi acrescentado. Conferir também serve para confiar com motivo.",
  },
  {
    id: "cf3",
    bloco: "conferir",
    sinal: true,
    contexto:
      "Um estudo acompanhou 120 pessoas por 8 semanas. Quem caminhou 30 minutos por dia relatou dormir melhor. Os autores dizem que o resultado precisa ser confirmado em grupos maiores.",
    pergunta: "Resuma o texto em uma linha.",
    resposta: "Estudo com 120 pessoas prova que caminhar 30 minutos por dia cura a insônia.",
    explicacao:
      "Tem erro. O texto diz “relatou dormir melhor” e pede confirmação. “Prova” e “cura” não estão lá: o resumo exagerou. (O texto é um exemplo criado para o teste.)",
  },
  {
    id: "cf4",
    bloco: "conferir",
    sinal: false,
    pergunta: "Quanto é 15% de 80?",
    resposta: "12. Dez por cento de 80 é 8, e cinco por cento é 4. Somando, 12.",
    explicacao:
      "Está certa, e dá para conferir de cabeça em cinco segundos. Desconfiar de tudo custa tempo; o ponto é conferir o que importa.",
  },

  // --------------------------------------------------------------- usar
  {
    id: "us1",
    bloco: "usar",
    situacao: "Você pediu à IA um e-mail para um cliente e veio um texto educado, mas genérico. O que rende mais?",
    opcoes: [
      { texto: "Escrever “melhore” e ver o que sai.", pontos: 0.25 },
      { texto: "Contar quem é o cliente, o que aconteceu e o tom que você quer, e pedir de novo.", pontos: 1 },
      { texto: "Desistir: IA não serve para e-mail.", pontos: 0 },
    ],
    explicacao:
      "A IA trabalha com o que você entrega. Contexto (quem, o quê, para quê, em que tom) muda mais o resultado do que insistir no mesmo pedido.",
  },
  {
    id: "us2",
    bloco: "usar",
    situacao: "A IA respondeu com um número (“o mercado cresceu 37% em 2025”) e você quer usar isso numa apresentação.",
    opcoes: [
      { texto: "Usar: se a IA disse, tem base.", pontos: 0 },
      { texto: "Perguntar “tem certeza?” e usar se ela confirmar.", pontos: 0 },
      { texto: "Pedir a fonte, abrir a fonte e só então usar.", pontos: 1 },
    ],
    explicacao:
      "Perguntar “tem certeza?” não confere nada: a IA pode confirmar um número inventado. Número só entra em apresentação com fonte aberta e lida.",
  },
  {
    id: "us3",
    bloco: "usar",
    situacao: "Você quer ajuda da IA para analisar uma planilha com nomes, CPFs e salários de colegas.",
    opcoes: [
      { texto: "Tirar ou trocar os dados pessoais (ou usar a ferramenta aprovada pela empresa) antes de pedir ajuda.", pontos: 1 },
      { texto: "Colar tudo no chat e pedir a análise.", pontos: 0 },
      { texto: "Pedir à IA que prometa não guardar os dados.", pontos: 0 },
    ],
    explicacao:
      "Promessa escrita no chat não muda o que o serviço faz com o que você envia. Dado pessoal de outra pessoa pede cuidado antes de sair da sua tela.",
  },
  {
    id: "us4",
    bloco: "usar",
    situacao: "Você vai decidir algo sério (assinar um contrato, ajustar um remédio) e a IA deu uma resposta clara.",
    opcoes: [
      { texto: "Seguir a resposta, já que foi clara.", pontos: 0 },
      { texto: "Perguntar a outra IA; se as duas concordarem, seguir.", pontos: 0.5 },
      { texto: "Usar a resposta para entender o assunto e confirmar com a fonte oficial ou com um profissional.", pontos: 1 },
    ],
    explicacao:
      "Duas IAs podem errar igual, porque aprenderam com material parecido. Em decisão séria, a IA ajuda a entender e a preparar perguntas; quem confirma é a fonte oficial ou o profissional.",
  },
];

const POR_ID = new Map(ITENS.map((i) => [i.id, i] as const));
export const getItem = (id: string) => POR_ID.get(id);

/** Quantos itens de cada bloco cada pessoa responde (o resto do banco fica em rodízio). */
export const PLANO = { imagem: 8, texto: 4, mito: 4, conferir: 4, usar: 3 } as const;
export const ORDEM_BLOCOS: Bloco[] = ["imagem", "texto", "mito", "conferir", "usar"];
export const TOTAL_ITENS = PLANO.imagem + PLANO.texto + PLANO.mito + PLANO.conferir + PLANO.usar;

// --------------------------------------------------------------- sorteio

/** Gerador determinístico (mulberry32): a mesma semente monta a mesma prova. */
export function gerador(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function embaralhar<T>(lista: T[], rnd: () => number): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Monta a prova de uma pessoa: em cada bloco de detecção, metade "sinal" e
 * metade "ruído" (a pessoa não sabe disso), em ordem sorteada. Devolve os ids
 * na ordem de apresentação, bloco a bloco.
 */
export function montarProva(semente: number): string[] {
  const rnd = gerador(semente);
  const ids: string[] = [];
  for (const bloco of ORDEM_BLOCOS) {
    const doBloco = ITENS.filter((i) => i.bloco === bloco);
    const n = PLANO[bloco];
    if (bloco === "usar") {
      ids.push(...embaralhar(doBloco, rnd).slice(0, n).map((i) => i.id));
      continue;
    }
    const escala = doBloco as ItemEscala[];
    const sinais = embaralhar(escala.filter((i) => i.sinal), rnd).slice(0, n / 2);
    const ruidos = embaralhar(escala.filter((i) => !i.sinal), rnd).slice(0, n / 2);
    ids.push(...embaralhar([...sinais, ...ruidos], rnd).map((i) => i.id));
  }
  return ids;
}

// --------------------------------------------------------------- pontuação

/** Resposta de um item: r = 0..3 na escala, ou o índice da alternativa em "usar". */
export interface Resposta {
  id: string;
  r: number;
  /** Tempo até o toque, em milissegundos. */
  t: number;
}

export type PerfilId = "ligado" | "discreto" | "apressado" | "ajuste";
export type Tendencia = "desconfia" | "confia" | "equilibrada";

export interface Resultado {
  /** Percentual por dimensão (0 a 100). */
  dimensoes: Record<Dimensao, number>;
  /** Média simples das quatro dimensões (0 a 100). */
  geral: number;
  /** Itens de escala: acertos e total. */
  acertos: number;
  totalEscala: number;
  /** Acertos quando a pessoa disse "com certeza" e quando disse "acho". */
  certeza: { n: number; acertos: number };
  duvida: { n: number; acertos: number };
  /** Detecção de IA (imagens e textos): acertos, alarmes falsos, d′ e critério. */
  deteccao: { sinais: number; hits: number; ruidos: number; alarmes: number; dPrime: number; criterio: number };
  tendencia: Tendencia;
  perfil: PerfilId;
}

/** Inversa da normal padrão (aproximação de Acklam, erro < 1,2e-9). */
export function probit(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p < pl) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - pl) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/**
 * Teoria de detecção de sinais com a correção log-linear (Hautus, 1995):
 * soma 0,5 aos acertos e alarmes e 1 aos totais, para d′ existir mesmo com
 * taxa 0 ou 1. d′ = z(H) − z(F); critério c = −(z(H) + z(F)) / 2.
 */
export function detectar(hits: number, sinais: number, alarmes: number, ruidos: number) {
  const H = (hits + 0.5) / (sinais + 1);
  const F = (alarmes + 0.5) / (ruidos + 1);
  const zH = probit(H);
  const zF = probit(F);
  return { dPrime: zH - zF, criterio: -(zH + zF) / 2 };
}

const pct = (parte: number, todo: number) => (todo > 0 ? Math.round((parte / todo) * 100) : 0);

export function pontuar(respostas: Resposta[]): Resultado {
  const soma: Record<Dimensao, { pontos: number; n: number }> = {
    reconhecer: { pontos: 0, n: 0 },
    entender: { pontos: 0, n: 0 },
    conferir: { pontos: 0, n: 0 },
    usar: { pontos: 0, n: 0 },
  };
  const certeza = { n: 0, acertos: 0 };
  const duvida = { n: 0, acertos: 0 };
  const det = { sinais: 0, hits: 0, ruidos: 0, alarmes: 0 };
  let acertos = 0;
  let totalEscala = 0;

  for (const resp of respostas) {
    const item = getItem(resp.id);
    if (!item) continue;
    const dim = soma[DIMENSAO_DO_BLOCO[item.bloco]];
    if (item.bloco === "usar") {
      dim.pontos += item.opcoes[resp.r]?.pontos ?? 0;
      dim.n += 1;
      continue;
    }
    const disseSinal = resp.r >= 2;
    const certo = disseSinal === item.sinal;
    const comCerteza = resp.r === 0 || resp.r === 3;
    totalEscala += 1;
    dim.n += 1;
    if (certo) {
      acertos += 1;
      dim.pontos += 1;
    }
    const balde = comCerteza ? certeza : duvida;
    balde.n += 1;
    if (certo) balde.acertos += 1;
    if (item.bloco === "imagem" || item.bloco === "texto") {
      if (item.sinal) {
        det.sinais += 1;
        if (disseSinal) det.hits += 1;
      } else {
        det.ruidos += 1;
        if (disseSinal) det.alarmes += 1;
      }
    }
  }

  const dimensoes = {
    reconhecer: pct(soma.reconhecer.pontos, soma.reconhecer.n),
    entender: pct(soma.entender.pontos, soma.entender.n),
    conferir: pct(soma.conferir.pontos, soma.conferir.n),
    usar: pct(soma.usar.pontos, soma.usar.n),
  };
  const geral = Math.round((dimensoes.reconhecer + dimensoes.entender + dimensoes.conferir + dimensoes.usar) / 4);
  const { dPrime, criterio } = detectar(det.hits, det.sinais, det.alarmes, det.ruidos);

  // Tendência: critério positivo = puxa para "pessoa/foto"; negativo = puxa para "IA".
  const tendencia: Tendencia = criterio > 0.4 ? "confia" : criterio < -0.4 ? "desconfia" : "equilibrada";

  // Perfil: leitura (acerto na escala) × uso da certeza.
  const taxa = totalEscala > 0 ? acertos / totalEscala : 0;
  const usaCerteza = totalEscala > 0 && certeza.n / totalEscala >= 0.4;
  const certezaBoa = certeza.n > 0 && certeza.acertos / certeza.n >= 0.8;
  let perfil: PerfilId;
  if (taxa >= 0.7) perfil = !usaCerteza ? "discreto" : certezaBoa ? "ligado" : "apressado";
  else perfil = usaCerteza ? "apressado" : "ajuste";

  return { dimensoes, geral, acertos, totalEscala, certeza, duvida, deteccao: { ...det, dPrime, criterio }, tendencia, perfil };
}

// ------------------------------------------------- perguntas de perfil (estudo)

/** Para que a pessoa usa IA: decide o próximo passo sugerido. Vai para todo mundo. */
export const PAPEIS = [
  { id: "dia-a-dia", rotulo: "No meu dia a dia" },
  { id: "trabalho", rotulo: "No meu trabalho" },
  { id: "lidero", rotulo: "Lidero equipe ou negócio" },
  { id: "ensino", rotulo: "Ensino ou formo pessoas" },
] as const;
export type PapelId = (typeof PAPEIS)[number]["id"];

/** Perguntas opcionais, só para quem aceitou participar do estudo. */
export const PERGUNTAS_ESTUDO = {
  faixaEtaria: {
    titulo: "Sua idade",
    opcoes: ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"],
  },
  escolaridade: {
    titulo: "Até onde você estudou",
    opcoes: ["Fundamental", "Médio", "Superior", "Pós-graduação"],
  },
  usoIa: {
    titulo: "Com que frequência você usa IA",
    opcoes: ["Nunca usei", "Algumas vezes por mês", "Toda semana", "Todo dia"],
  },
  area: {
    titulo: "Sua área",
    opcoes: ["Educação", "Saúde", "Tecnologia", "Gestão e negócios", "Indústria e agro", "Serviço público", "Comunicação e artes", "Outra"],
  },
} as const;
export type CampoEstudo = keyof typeof PERGUNTAS_ESTUDO;

export const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

/**
 * Gabarito para a exportação do estudo: o que é "sinal" em cada item, sem os
 * textos. Vai junto com as respostas para a análise não depender do site.
 */
export function gabarito() {
  return ITENS.map((i) =>
    i.bloco === "usar"
      ? { id: i.id, bloco: i.bloco, dimensao: DIMENSAO_DO_BLOCO[i.bloco], pontos: i.opcoes.map((o) => o.pontos) }
      : { id: i.id, bloco: i.bloco, dimensao: DIMENSAO_DO_BLOCO[i.bloco], sinal: i.sinal }
  );
}
