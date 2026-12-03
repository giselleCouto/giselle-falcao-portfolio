// Textos e regras da página do teste "Além do Hype" (/alem-do-hype, rota curta
// /teste-ia). O banco de itens e a pontuação ficam em shared/alemDoHype.ts.
//
// O teste tem duas funções ao mesmo tempo:
// 1. Isca: a pessoa descobre o seu "radar de IA" e recebe o próximo passo
//    (curso, mentoria, programa para a empresa ou palestra).
// 2. Estudo: quem aceita participa de uma pesquisa com respostas anônimas
//    (protocolo e modelos em estudo-alem-do-hype/, na pasta de trabalho).
//
// Regras de texto (as mesmas do lançamento, não mudar sem a Giselle): tom
// amigável, sem pressão e sem vergonha de errar; nada de promessa de cargo,
// salário ou retorno; número só com fonte e ano; extensão nunca é "pós".

import type { Bloco, Dimensao, PapelId, PerfilId, Resultado, Tendencia } from "@shared/alemDoHype";
import { getNivel, type NivelId } from "./ninguemNasceFluenteData";

export const AH_ROTA = "/alem-do-hype";
export const AH_ROTA_CURTA = "/teste-ia";
export const AH_CAMPANHA = "alem-do-hype";
export const AH_SITE = "https://www.coutofalcao.com";

/** Canais com rota curta própria (/teste-ia/instagram...): a rota vira a origem. */
export const AH_CANAIS = ["youtube", "instagram", "linkedin", "tiktok", "whatsapp", "palestra", "amigos"] as const;
export type AhCanal = (typeof AH_CANAIS)[number];

export const ah = {
  selo: "Além do Hype · teste gratuito",
  titulo: "O seu radar está pronto para um mundo com IA?",
  subtitulo:
    "Fotos, textos e respostas de IA para você julgar. São 23 toques e uns 4 minutos. No fim, você vê o seu Radar de IA: o que você reconhece, o que entende, o que confere e como usa.",
  promessas: ["Sem cadastro para ver o resultado", "Nenhuma pegadinha de vocabulário técnico", "Errar faz parte: ninguém nasce fluente"],
  autora: "Criado pela Profa. Dra. Giselle Falcão, doutora em Modelagem Matemática Computacional pelo CEFET-MG.",
  palpite: {
    titulo: "Antes de começar, um palpite",
    texto: "De cada 10 respostas, quantas você acha que vai acertar?",
    nota: "No fim a gente compara o palpite com o resultado.",
  },
  papel: {
    titulo: "Última pergunta",
    texto: "Onde a IA mais aparece na sua vida hoje?",
    nota: "Serve para indicar o próximo passo que combina com você.",
  },
};

/** O convite para o estudo: escolha ativa, antes de começar. */
export const estudo = {
  titulo: "Este teste também é um estudo",
  texto:
    "Uma pesquisa sobre como as pessoas estão lidando com a IA. Se você topar, suas respostas entram no estudo sem nome, sem e-mail e sem endereço de internet. Dá para fazer o teste do mesmo jeito sem participar.",
  botaoSim: "Começar e participar do estudo",
  botaoNao: "Só fazer o teste",
  idade: "Para participar do estudo é preciso ter 18 anos ou mais.",
  detalhesTitulo: "O que fica guardado, se eu participar?",
  detalhes: [
    "Qual botão você tocou em cada questão e quanto tempo levou.",
    "O seu palpite, o tipo de aparelho (celular ou computador), o canal por onde você chegou e o dia, sem a hora.",
    "As respostas de perfil do final (idade em faixas, estudo, área, estado), se você quiser preencher. Todas são opcionais.",
    "Nada disso fica ligado ao seu nome ou e-mail, mesmo que você peça o relatório completo depois. Por isso também não dá para localizar e apagar uma participação específica.",
    "Os resultados são publicados só em conjunto. Dúvidas: giselle@coutofalcao.com.",
  ],
  perfilTitulo: "Três toques para a ciência (opcional)",
  perfilTexto: "Ajudam a comparar grupos no estudo. Pule o que não quiser responder.",
};

export const BLOCOS: Record<Bloco, { titulo: string; instrucao: string; pergunta: string }> = {
  imagem: {
    titulo: "Foto ou IA?",
    instrucao: "Oito imagens. Em cada uma, diga se saiu de uma câmera ou de uma IA, e com quanta certeza.",
    pergunta: "Esta imagem saiu de uma câmera ou de uma IA?",
  },
  texto: {
    titulo: "Pessoa ou IA?",
    instrucao: "Quatro trechos no estilo de mais de cem anos atrás. Alguns são de autores daquela época; outros, de uma IA imitando o estilo.",
    pergunta: "Quem escreveu este trecho?",
  },
  mito: {
    titulo: "Fato ou mito?",
    instrucao: "Quatro frases que circulam por aí sobre como a IA funciona.",
    pergunta: "Esta frase é fato ou mito?",
  },
  conferir: {
    titulo: "Confia ou confere?",
    instrucao: "Quatro respostas dadas por uma IA. Diga se a resposta está certa ou se tem erro.",
    pergunta: "A resposta da IA está certa?",
  },
  usar: {
    titulo: "O que você faria?",
    instrucao: "Três situações do dia a dia. Escolha a saída que rende mais.",
    pergunta: "O que você faria?",
  },
};

export const DIMENSOES: Record<Dimensao, { rotulo: string; oQueMede: string; treino: string }> = {
  reconhecer: {
    rotulo: "Reconhecer",
    oQueMede: "Separar o que saiu de uma câmera ou de uma pessoa do que saiu de uma IA.",
    treino:
      "Troque a pergunta “parece IA?” por “de onde isso veio?”. Procure a origem: quem publicou primeiro, quando, e se há outra fonte mostrando a mesma cena ou o mesmo texto.",
  },
  entender: {
    rotulo: "Entender",
    oQueMede: "Saber como a IA funciona de verdade, sem exagero para cima nem para baixo.",
    treino:
      "Guarde três ideias: a IA escreve o que é provável, não o que é verdade; ela varia de uma resposta para outra; e repete os padrões do material com que aprendeu.",
  },
  conferir: {
    rotulo: "Conferir",
    oQueMede: "Achar o erro numa resposta bem escrita, e confiar com motivo quando ela está certa.",
    treino:
      "Antes de usar uma resposta, confira uma coisa: a conta, a fonte ou o trecho original. Uma conferência pequena, toda vez, vale mais do que desconfiar de tudo.",
  },
  usar: {
    rotulo: "Usar",
    oQueMede: "Tirar resultado da IA no dia a dia sem expor dados e sem terceirizar a decisão.",
    treino:
      "Dê contexto no pedido (quem, o quê, para quê), tire dados pessoais antes de colar e deixe a decisão séria com a fonte oficial ou com o profissional.",
  },
};

export const PERFIS: Record<PerfilId, { nome: string; resumo: string }> = {
  ligado: {
    nome: "Radar ligado",
    resumo:
      "Você lê bem o que aparece na tela e sabe quando pode confiar no próprio julgamento: quando disse “com certeza”, quase sempre acertou.",
  },
  discreto: {
    nome: "Radar discreto",
    resumo:
      "Você acerta mais do que acredita. O olhar está treinado; falta dar a ele o crédito que merece. E quem duvida de si costuma conferir, o que é um ótimo hábito.",
  },
  apressado: {
    nome: "Radar apressado",
    resumo:
      "Em algumas respostas, a certeza chegou antes da conferência. Acontece com quase todo mundo: texto fluente e imagem bonita convencem rápido. O treino é pequeno: uma pausa antes do “com certeza”.",
  },
  ajuste: {
    nome: "Radar em ajuste",
    resumo:
      "Você ainda está formando o olhar, e usou a dúvida onde ela cabia. É um ótimo ponto de partida: quem sabe o que ainda não sabe aprende mais rápido.",
  },
};

export const TENDENCIAS: Record<Tendencia, string> = {
  desconfia:
    "Na dúvida, você aposta em “IA”. Isso protege de engano, mas tem um custo: algumas coisas feitas por gente levaram o rótulo de máquina.",
  confia: "Na dúvida, você aposta em “gente”. É uma leitura generosa, e deixa passar parte do que foi feito por máquina.",
  equilibrada: "Você não puxou para nenhum lado: sem o vício de chamar tudo de IA nem de achar que tudo é de gente.",
};

/** Contexto com fonte, mostrado junto do resultado de "Reconhecer". */
export const CONTEXTO_RECONHECER =
  "Se você ficou perto da metade em “Reconhecer”, está em boa companhia: num estudo de 2023 com mais de 4 mil participantes, o acerto em dizer se um texto era de pessoa ou de IA ficou perto do acaso (Jakesch, Hancock e Naaman, revista PNAS).";

/**
 * Aviso de limite do resultado. Com 23 respostas a nota individual oscila de
 * uma vez para outra (ver estudo-alem-do-hype/, seção 5.6 do protocolo).
 */
export const RETRATO_DE_MOMENTO =
  "Leia este resultado como um retrato de momento, feito com 23 respostas. Não é laudo nem nota definitiva: em outro dia, com outras perguntas, o radar pode sair um pouco diferente.";

export interface Passo {
  nivel: NivelId;
  curso: string;
  porque: string;
  href: string;
}

/**
 * Próximo passo sugerido: o papel diz o contexto e a nota geral diz a altura.
 * Leva para o nível certo da página /nivel, que tem preço, datas e certificado.
 */
export function proximoPasso(papel: PapelId | null, geral: number): Passo {
  let nivel: NivelId;
  if (papel === "lidero") nivel = geral < 55 ? 2 : 3;
  else if (papel === "trabalho" || papel === "ensino") nivel = geral < 55 ? 1 : 2;
  else nivel = geral < 75 ? 1 : 2;
  const porque: Record<NivelId, string> = {
    1: "Para usar IA com segurança no dia a dia: pedir bem, conferir e proteger os seus dados.",
    2: "Para decidir com dados e IA no trabalho: ler resultado, questionar número e saber quando a IA ajuda.",
    3: "Para quem lidera: estratégia, governança e as decisões de IA que mudam o rumo de uma equipe ou de um negócio.",
  };
  return { nivel, curso: getNivel(nivel).curso, porque: porque[nivel], href: `/nivel#nivel-${nivel}` };
}

/** As quatro portas, sempre visíveis no resultado. */
export const PORTAS = [
  {
    id: "cursos",
    titulo: "Cursos",
    texto: "Três níveis, do uso no dia a dia à liderança. Você entra pelo seu.",
    cta: "Ver os três níveis",
    href: "/nivel",
  },
  {
    id: "mentoria",
    titulo: "Mentoria",
    texto: "Acompanhamento de perto para a sua carreira ou o seu projeto com dados e IA.",
    cta: "Conhecer a mentoria",
    href: "/giselle/mentoria",
  },
  {
    id: "empresas",
    titulo: "Consultoria e programas",
    texto: "Para a empresa: diagnóstico, formação de equipes e projetos de IA com critério.",
    cta: "Ver serviços",
    href: "/giselle/servicos",
  },
  {
    id: "palestras",
    titulo: "Palestras",
    texto: "Leve este teste para a sua equipe ou evento: a plateia responde ao vivo e discute o resultado.",
    cta: "Ver palestras",
    href: "/giselle/palestras",
  },
] as const;

/** Faixa da nota geral que vai no lead (a nota exata fica só com a pessoa). */
export function faixaGeral(geral: number) {
  if (geral < 40) return "abaixo de 40";
  if (geral < 60) return "entre 40 e 59";
  if (geral < 80) return "entre 60 e 79";
  return "80 ou mais";
}

export function linkCompartilhar() {
  return `${AH_SITE}${AH_ROTA_CURTA}/amigos`;
}

export function textoCompartilhar(r: Resultado) {
  return `Fiz o teste Além do Hype e deu “${PERFIS[r.perfil].nome}”: ${r.geral} de 100. São fotos, textos e respostas de IA para julgar, em uns 4 minutos. Quer ver o seu? ${linkCompartilhar()}`;
}

export function whatsappCompartilhar(r: Resultado) {
  return `https://wa.me/?text=${encodeURIComponent(textoCompartilhar(r))}`;
}

export const relatorio = {
  titulo: "Quer o relatório completo?",
  texto:
    "O gabarito comentado das suas 23 respostas, com as pistas de cada uma e as fontes, e um treino curto para cada dimensão do seu radar. Abre aqui mesmo, na hora.",
  consentimento: "Aceito receber o relatório e mensagens da Giselle Falcão sobre IA. Posso sair quando quiser.",
  botao: "Abrir o relatório completo",
};
