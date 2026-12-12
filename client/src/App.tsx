// Design reminder: a home funciona como hub institucional, enquanto Giselle e Jade operam como frentes autorais distintas,
// com uma home seletora sofisticada e duas personas claramente distintas,
// preservando continuidade de marca, profundidade institucional e navegação fluida.

import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { ArrowRight, BrainCircuit, Orbit, Sparkles } from "lucide-react";
import { Link, Route, Switch, useLocation, Redirect } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import PortfolioSite from "./components/PortfolioSite";
import { ThemeProvider } from "./contexts/ThemeContext";
import { caseStudies, faqItems, insightArticles } from "./lib/portfolioData";
import { getCourse } from "./lib/courses";
import { iaEmpresas } from "./lib/iaEmpresasData";
import { programasExecutivos } from "./lib/programasExecutivosData";
import { mba } from "./lib/mbaData";
import { doDadoAoValor } from "./lib/doDadoAoValorData";
import { fluenteCompleto } from "./lib/fluenteCompletoData";
import { schemaOferta } from "./lib/turma01Data";
import { minasSummitFaqItems, minasSummitFaqMeta, minasSummitSocialLinks } from "./lib/minasSummitFaqData";
import AiOsExperience from "./pages/AiOsExperience";
import CourseCatalog from "./pages/CourseCatalog";
import CoursePlayer from "./pages/CoursePlayer";
import GiselleCourses from "./pages/GiselleCourses";
import GiselleHome from "./pages/giselle/GiselleHome";
import GiselleIAEmpresas from "./pages/giselle/GiselleIAEmpresas";
import GiselleProgramasExecutivos from "./pages/giselle/GiselleProgramasExecutivos";
import GiselleFluente from "./pages/giselle/GiselleFluente";
import GiselleAula from "./pages/giselle/GiselleAula";
import GiselleArtigo from "./pages/giselle/GiselleArtigo";
import GiselleFluenteCompleto from "./pages/giselle/GiselleFluenteCompleto";
import GiselleMba from "./pages/giselle/GiselleMba";
import GiselleDoDadoAoValor from "./pages/giselle/GiselleDoDadoAoValor";
import GiselleNinguemNasceFluente from "./pages/giselle/GiselleNinguemNasceFluente";
import GiselleAlemDoHype from "./pages/giselle/GiselleAlemDoHype";
import GiselleEstudoIA from "./pages/giselle/GiselleEstudoIA";
import GiselleObrigado from "./pages/giselle/GiselleObrigado";
import GiselleServicos from "./pages/giselle/GiselleServicos";
import GiselleSobre from "./pages/giselle/GiselleSobre";
import GiselleContato from "./pages/giselle/GiselleContato";
import GiselleDossie from "./pages/giselle/GiselleDossie";
import GiselleInteresse from "./pages/giselle/GiselleInteresse";
import GiselleLivroComprar from "./pages/giselle/GiselleLivroComprar";
import GiselleMentoria from "./pages/giselle/GiselleMentoria";
import GiselleMentoriaHub from "./pages/giselle/GiselleMentoriaHub";
import GisellePalestras from "./pages/giselle/GisellePalestras";
import GiselleDiagnosticoIA from "./pages/giselle/GiselleDiagnosticoIA";
import GiselleBio from "./pages/giselle/GiselleBio";
import GisellePrivacidade from "./pages/giselle/GisellePrivacidade";
import GiselleKit from "./pages/giselle/GiselleKit";
import GiselleMasterclass from "./pages/giselle/GiselleMasterclass";
import GisellePainel from "./pages/giselle/GisellePainel";
import GiselleEstudantes from "./pages/giselle/GiselleEstudantes";
import GiselleWhatsapp from "./pages/giselle/GiselleWhatsapp";
import GiselleLab from "./pages/giselle/GiselleLab";
import GiselleTrajetoria from "./pages/giselle/GiselleTrajetoria";
import GiselleTrilha from "./pages/giselle/GiselleTrilha";
import GiselleTrilhas from "./pages/giselle/GiselleTrilhas";
import GiselleTrilhaCarreira from "./pages/giselle/GiselleTrilhaCarreira";
import { getDailyVisitorId, readTrackingParams, stickAttribution } from "./lib/tracking";
import { installEventTracking } from "./lib/eventos";
import { trilhasCarreira } from "./lib/trilhasCarreiraData";
import MinasSummitFaq from "./pages/MinasSummitFaq";

function upsertMeta(selector: string, attributeName: "name" | "property", attributeValue: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(selector);

  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attributeName, attributeValue);
    document.head.appendChild(tag);
  }

  tag.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let tag = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (!tag) {
    tag = document.createElement("link");
    tag.setAttribute("rel", "canonical");
    document.head.appendChild(tag);
  }

  tag.setAttribute("href", href);
}

function upsertJsonLd(id: string, data: Record<string, unknown>) {
  let tag = document.getElementById(id) as HTMLScriptElement | null;

  if (!tag) {
    tag = document.createElement("script");
    tag.type = "application/ld+json";
    tag.id = id;
    document.head.appendChild(tag);
  }

  tag.textContent = JSON.stringify(data);
}

function removeJsonLd(id: string) {
  document.getElementById(id)?.remove();
}

// Rotas-atalho que renderizam o mesmo conteúdo de uma URL principal:
// o canonical (e og:url) deve apontar sempre para a variante listada no
// sitemap, evitando conteúdo duplicado aos olhos dos buscadores.
const CANONICAL_ALIASES: Record<string, string> = {
  "/trilhas": "/giselle/trilhas",
  "/trilhas/": "/giselle/trilhas",
  "/mentoria": "/giselle/mentoria",
  "/impulso": "/giselle/mentoria/impulso",
  "/trajetoria": "/giselle/mentoria/trajetoria",
  "/trajetoria/": "/giselle/mentoria/trajetoria",
  "/lab": "/giselle/lab",
  "/lab/": "/giselle/lab",
  "/giselle/lab/": "/giselle/lab",
  "/kit/": "/kit",
  "/giselle/kit": "/kit",
  "/giselle/kit/": "/kit",
  "/kit/diagnostico": "/kit",
  "/kit/checklist": "/kit",
  "/kit/roteiro": "/kit",
  "/masterclass/": "/masterclass",
  "/giselle/masterclass": "/masterclass",
  "/giselle/masterclass/": "/masterclass",
  "/privacidade/": "/privacidade",
  "/politica-de-privacidade": "/privacidade",
  "/politica-de-privacidade/": "/privacidade",
  "/palestras": "/giselle/palestras",
  "/empresas": "/giselle/ia-para-empresas",
  "/empresas/": "/giselle/ia-para-empresas",
  "/programas-executivos": "/giselle/programas-executivos",
  "/programas-executivos/": "/giselle/programas-executivos",
  "/nokahi-edu": "/giselle/programas-executivos",
  "/giselle/diagnostico-ia": "/diagnostico-ia",
  "/linkedin": "/diagnostico-ia",
  "/linkedin/": "/diagnostico-ia",
  "/giselle/interesse": "/interesse",
  "/fluente/": "/fluente",
  "/fluente/youtube": "/fluente",
  "/fluente/instagram": "/fluente",
  "/fluente/linkedin": "/fluente",
  "/fluente/tiktok": "/fluente",
  "/kit-letramento": "/fluente",
  // Páginas de vendas da Turma 01 (NOKAHI EDU): atalhos e rotas curtas por canal
  "/mba/": "/mba",
  "/mba/instagram": "/mba",
  "/mba/facebook": "/mba",
  "/mba/youtube": "/mba",
  "/mba/linkedin": "/mba",
  "/mba/tiktok": "/mba",
  "/mba/whatsapp": "/mba",
  "/do-dado-ao-valor/": "/do-dado-ao-valor",
  "/extensao": "/do-dado-ao-valor",
  "/extensao/": "/do-dado-ao-valor",
  "/do-dado-ao-valor/instagram": "/do-dado-ao-valor",
  "/do-dado-ao-valor/facebook": "/do-dado-ao-valor",
  "/do-dado-ao-valor/youtube": "/do-dado-ao-valor",
  "/do-dado-ao-valor/linkedin": "/do-dado-ao-valor",
  "/do-dado-ao-valor/tiktok": "/do-dado-ao-valor",
  "/do-dado-ao-valor/whatsapp": "/do-dado-ao-valor",
  // Fluente em IA completo (curso livre, Turma 01): entrada própria dos anúncios
  "/fluente-completo/": "/fluente-completo",
  "/fluente-completo/instagram": "/fluente-completo",
  "/fluente-completo/facebook": "/fluente-completo",
  "/fluente-completo/youtube": "/fluente-completo",
  "/fluente-completo/linkedin": "/fluente-completo",
  "/fluente-completo/tiktok": "/fluente-completo",
  "/fluente-completo/whatsapp": "/fluente-completo",
  // Lançamento "Ninguém nasce fluente" (Turma 01): /nivel é a rota curta
  "/ninguem-nasce-fluente/": "/ninguem-nasce-fluente",
  "/nivel": "/ninguem-nasce-fluente",
  "/nivel/": "/ninguem-nasce-fluente",
  "/nivel/youtube": "/ninguem-nasce-fluente",
  "/nivel/instagram": "/ninguem-nasce-fluente",
  "/nivel/linkedin": "/ninguem-nasce-fluente",
  "/nivel/tiktok": "/ninguem-nasce-fluente",
  "/nivel/whatsapp": "/ninguem-nasce-fluente",
  // Teste "Além do Hype": /teste-ia é a rota curta
  "/alem-do-hype/": "/alem-do-hype",
  "/teste-ia": "/alem-do-hype",
  "/teste-ia/": "/alem-do-hype",
  "/teste-ia/youtube": "/alem-do-hype",
  "/teste-ia/instagram": "/alem-do-hype",
  "/teste-ia/linkedin": "/alem-do-hype",
  "/teste-ia/tiktok": "/alem-do-hype",
  "/teste-ia/whatsapp": "/alem-do-hype",
  "/teste-ia/palestra": "/alem-do-hype",
  "/teste-ia/amigos": "/alem-do-hype",
  "/giselle/trilhas/arquiteto-dados-ia": "/giselle/trilha",
};

// Rastreamento anônimo de acessos (LGPD-safe: sem IP, sem identificador de
// pessoa). Lê ?src= (canal — ex.: QR de um evento) e ?c= (campanha) na chegada
// e mantém a atribuição na sessão; deduplica cada rota por sessão para não
// contar recarregamentos. Best-effort: falha em silêncio.
// Rotas que SÃO um canal (porta de divulgação): a visita herda a origem mesmo
// sem ?src= — espelha a prop source passada às rotas no Router.
const ROUTE_CHANNELS: Record<string, string> = {
  "/linkedin": "linkedin",
  "/linkedin/": "linkedin",
  "/bio": "instagram",
  "/bio/": "instagram",
  "/youtube": "youtube",
  "/youtube/": "youtube",
  // Kit de Letramento Fluente em IA: uma rota curta por canal de anúncio/descrição
  "/fluente/youtube": "youtube",
  "/fluente/instagram": "instagram",
  "/fluente/linkedin": "linkedin",
  "/fluente/tiktok": "tiktok",
  // Páginas de vendas da Turma 01: a rota curta carimba a origem
  "/mba/instagram": "instagram",
  "/mba/facebook": "facebook",
  "/mba/youtube": "youtube",
  "/mba/linkedin": "linkedin",
  "/mba/tiktok": "tiktok",
  "/mba/whatsapp": "whatsapp",
  "/do-dado-ao-valor/instagram": "instagram",
  "/do-dado-ao-valor/facebook": "facebook",
  "/do-dado-ao-valor/youtube": "youtube",
  "/do-dado-ao-valor/linkedin": "linkedin",
  "/do-dado-ao-valor/tiktok": "tiktok",
  "/do-dado-ao-valor/whatsapp": "whatsapp",
  "/fluente-completo/instagram": "instagram",
  "/fluente-completo/facebook": "facebook",
  "/fluente-completo/youtube": "youtube",
  "/fluente-completo/linkedin": "linkedin",
  "/fluente-completo/tiktok": "tiktok",
  "/fluente-completo/whatsapp": "whatsapp",
  // Lançamento "Ninguém nasce fluente": uma rota curta por canal
  "/nivel/youtube": "youtube",
  "/nivel/instagram": "instagram",
  "/nivel/linkedin": "linkedin",
  "/nivel/tiktok": "tiktok",
  "/nivel/whatsapp": "whatsapp",
  // Teste "Além do Hype": uma rota curta por canal (amigos = link de quem compartilhou o resultado)
  "/teste-ia/youtube": "youtube",
  "/teste-ia/instagram": "instagram",
  "/teste-ia/linkedin": "linkedin",
  "/teste-ia/tiktok": "tiktok",
  "/teste-ia/whatsapp": "whatsapp",
  "/teste-ia/palestra": "palestra",
  "/teste-ia/amigos": "amigos",
};

function trackVisit(path: string) {
  try {
    const { srcParam, cParam } = readTrackingParams();
    stickAttribution(srcParam, cParam);
    const source =
      srcParam ?? ROUTE_CHANNELS[path] ?? sessionStorage.getItem("trk-src") ?? undefined;
    const campaign = cParam ?? sessionStorage.getItem("trk-c") ?? undefined;

    // Só o host de onde a pessoa veio (nunca a URL completa), e só se externo.
    // Guard próprio: um referrer malformado não pode custar a contagem.
    let referrer: string | undefined;
    try {
      if (document.referrer) {
        const refHost = new URL(document.referrer).host;
        if (refHost && refHost !== window.location.host) referrer = refHost.slice(0, 255);
      }
    } catch {
      referrer = undefined;
    }

    const dedupeKey = `trk-v:${path}`;
    if (sessionStorage.getItem(dedupeKey)) return;
    sessionStorage.setItem(dedupeKey, "1");

    void fetch("/api/trpc/academy.visita", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        json: { path, visitorId: getDailyVisitorId(), source, campaign, referrer },
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* sessionStorage indisponível (modo anônimo estrito) — segue sem medir */
  }
}

function RouteSeo() {
  const [location] = useLocation();

  // Cliques, formulários e rolagem — mostram em que etapa a pessoa para.
  useEffect(() => installEventTracking(), []);

  useEffect(() => {
    // Navegação SPA deve se comportar como troca de página: volta ao topo.
    // Âncoras same-page (#candidatura etc.) não alteram o pathname do wouter,
    // então não passam por aqui e continuam funcionando.
    window.scrollTo(0, 0);
    trackVisit(location || "/");
  }, [location]);

  useEffect(() => {
    // Host canônico único: evita conteúdo duplicado entre www e subdomínios.
    const origin = "https://www.coutofalcao.com";
    const pathname = location || "/";
    const canonicalUrl = new URL(CANONICAL_ALIASES[pathname] ?? pathname, origin).toString();

    let title = "Giselle Falcão | AI que entende, transforma e impulsiona";
    let description =
      "AI que entende, transforma e impulsiona. Dra. Giselle Falcão — PhD, pesquisadora e consultora em IA industrial, modelagem matemática e ciência de dados, com soluções em produção, cursos, mentoria e o livro Metodologia CEOD.";
    let keywords =
      "Giselle Falcão, Giselle Couto Falcão, inteligência artificial, consultoria em IA, modelagem matemática, ciência de dados, cursos de IA, mentoria mulheres em dados, Metodologia CEOD";

    removeJsonLd("giselle-person-schema");
    removeJsonLd("giselle-faq-schema");
    removeJsonLd("ia-empresas-faq-schema");
    removeJsonLd("programas-executivos-schema");
    removeJsonLd("nokahi-edu-oferta-schema");
    removeJsonLd("giselle-case-studies-schema");
    removeJsonLd("giselle-insights-schema");
    removeJsonLd("giselle-course-schema");
    removeJsonLd("giselle-book-schema");
    removeJsonLd("minas-summit-faq-schema");
    removeJsonLd("minas-summit-speaker-schema");

    if (location === "/giselle/cursos") {
      title = "Cursos de IA e Dados com Certificado | Giselle Falcão Academy";
      description =
        "Cursos práticos de Machine Learning, análise de dados, IA aplicada e agentes de IA — com trilha gamificada, laboratórios no navegador e certificado. Cursos gratuitos para começar hoje.";
      keywords =
        "curso de inteligência artificial, curso de machine learning gratuito, curso de análise de dados, curso de IA com certificado, Giselle Falcão Academy";
    } else if (location === "/giselle/cursos/checkout") {
      title = "Checkout do Curso | Giselle Falcão";
      description =
        "Libere os módulos avançados do curso de IA generativa com checkout seguro, PIX, laboratório visual e continuidade autenticada do aprendizado.";
      keywords = "checkout curso IA, curso de IA generativa, PIX, Giselle Falcão";
    } else if (location === "/giselle/cursos/lab") {
      title = "Laboratório Visual do Curso | Giselle Falcão";
      description =
        "Ambiente visual de prática do curso de IA generativa com simulação de parâmetros de RAG, chunking, top-k, temperatura e fidelidade esperada.";
      keywords = "laboratório de IA generativa, RAG, prática em IA, Giselle Falcão";
    } else if (location === "/giselle/cursos/meus-cursos") {
      title = "Meus Cursos | Giselle Falcão";
      description =
        "Área autenticada dos cursos de Giselle Falcão com histórico detalhado, retomada por aula, progresso salvo e status claro de liberação pós-compra.";
      keywords = "meus cursos, área do aluno, curso de IA, Giselle Falcão";
    } else if (location.startsWith("/giselle/cursos/")) {
      const slug = location.split("/")[3] ?? "";
      const course = getCourse(slug);

      if (course) {
        const empresas = course.publico === "empresas";
        title = empresas
          ? `${course.title} — Programa Executivo NOKAHI Edu, com Giselle Falcão`
          : `${course.title} — Curso ${course.free ? "Gratuito" : "Premium"} com Certificado | Giselle Falcão Academy`;
        description = empresas
          ? `${course.tagline} Programa Executivo NOKAHI Edu de ${course.hours}, conduzido por Giselle Falcão, em turma fechada: videoaulas, encontros ao vivo, projeto aplicado e certificado.`
          : `${course.tagline} Curso ${course.level.toLowerCase()} de ${course.hours} com trilha gamificada, práticas no navegador e certificado digital.`;
        keywords = `curso ${course.title}, curso de IA, curso ${course.free ? "gratuito" : "online"}, ${course.level}, certificado, Giselle Falcão Academy`;

        upsertJsonLd("giselle-course-schema", {
          "@context": "https://schema.org",
          "@type": "Course",
          name: course.title,
          description: course.description,
          inLanguage: "pt-BR",
          provider: empresas
            ? { "@type": "Organization", name: "NOKAHI Edu" }
            : {
                "@type": "Organization",
                name: "Giselle Falcão Academy",
                url: "https://www.coutofalcao.com/giselle",
              },
          offers: {
            "@type": "Offer",
            category: course.free ? "Free" : "Paid",
            ...(course.free ? { price: "0", priceCurrency: "BRL" } : {}),
          },
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: empresas ? "Blended" : "Online",
            ...(empresas ? { instructor: { "@type": "Person", name: "Giselle Falcão" } } : {}),
            courseWorkload: `PT${course.hours.replace(/\D/g, "")}H`,
          },
          educationalCredentialAwarded: "Certificado digital de conclusão",
          teaches: course.outcomes,
          audience: {
            "@type": "EducationalAudience",
            educationalRole: "student",
            audienceType: course.audience,
          },
        });
      }
    } else if (location === "/empresas" || location === "/giselle/ia-para-empresas") {
      title = "Inteligência para Decisões — IA para Empresas | Giselle Falcão";
      description =
        "Giselle Falcão prepara empresas, lideranças e times para decidir e operar com Dados e IA: qual dor do negócio a IA precisa resolver (diagnóstico e ganhos mensuráveis) e por que IA vai além dos LLMs — com abordagens provadas em produção.";
      keywords =
        "orientação em IA para empresas, consultoria independente de IA, treinamento de equipes em IA, IA além dos LLMs, diagnóstico de IA, inteligência para decisões, formação de lideranças em IA, Giselle Falcão";

      upsertJsonLd("ia-empresas-faq-schema", {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: iaEmpresas.faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      });
    } else if (
      location === "/giselle/programas-executivos" ||
      location === "/programas-executivos" ||
      location === "/nokahi-edu"
    ) {
      title = "Programas Executivos NOKAHI Edu: formação em Dados e IA para empresas | Giselle Falcão";
      description =
        "Cinco programas in-company de Dados e IA para cada nível da empresa — diretoria, gestores, equipes não técnicas e times de TI —, conduzidos por Giselle Falcão, PhD. Turma fechada, casos do seu setor e um projeto aplicado ao final.";
      keywords =
        "treinamento de IA para empresas, formação in company em inteligência artificial, capacitação em dados para gestores, IA generativa para equipes, agentes de IA para líderes, MLOps para times de dados, NOKAHI Edu, Giselle Falcão";

      upsertJsonLd("programas-executivos-schema", {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "FAQPage",
            mainEntity: programasExecutivos.faq.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          },
          {
            "@type": "ItemList",
            name: programasExecutivos.marca,
            itemListElement: programasExecutivos.programas.map((p, i) => {
              const course = getCourse(p.slug);
              return {
                "@type": "ListItem",
                position: i + 1,
                url: `https://www.coutofalcao.com/giselle/cursos/${p.slug}`,
                name: course?.title ?? p.entregavel,
              };
            }),
          },
        ],
      });
    } else if (location === "/fluente-completo" || location.startsWith("/fluente-completo/")) {
      // Páginas de vendas da Turma 01 (NOKAHI EDU) — curso livre Fluente em IA completo
      title = "Fluente em IA completo: curso livre para usar IA com segurança | NOKAHI EDU · Giselle Falcão";
      description =
        "A versão completa da série Fluente em IA: 10 h em 7 módulos, 100% on-line, com aulas gravadas. Usar IA no trabalho com segurança, conferir as respostas e montar um plano de 90 dias. Sem programação, com certificado de conclusão de curso livre.";
      keywords =
        "curso de IA, Fluente em IA, letramento em IA, IA no trabalho, uso seguro de IA, curso livre de inteligência artificial, NOKAHI EDU, Giselle Falcão";
      upsertJsonLd("nokahi-edu-oferta-schema", {
        "@context": "https://schema.org",
        "@graph": schemaOferta({
          nome: fluenteCompleto.nome,
          descricao: fluenteCompleto.sub,
          rota: "/fluente-completo",
          horas: 10,
          credencial: fluenteCompleto.certificado,
          precos: fluenteCompleto.precos,
          faq: fluenteCompleto.faq,
        }),
      });
    } else if (location === "/fluente" || location.startsWith("/fluente/") || location === "/kit-letramento") {
      title = "Kit de Letramento Fluente em IA (grátis) | NOKAHI EDU · Giselle Falcão";
      description =
        "Use IA com critério, não só com pressa: os 5 entregáveis da série Fluente em IA em 7 páginas — autoavaliação, Semáforo do Dado, Ficha de Caso de Uso, 7 perguntas antes de aprovar e plano de 90 dias. Grátis, para imprimir e usar no trabalho.";
      keywords =
        "letramento em IA, kit de letramento em IA, IA no trabalho, uso seguro de IA, Fluente em IA, NOKAHI EDU, Giselle Falcão";
    } else if (
      location === "/ninguem-nasce-fluente" ||
      location.startsWith("/ninguem-nasce-fluente/") ||
      location === "/nivel" ||
      location.startsWith("/nivel/")
    ) {
      title = "Ninguém nasce fluente em IA: em qual nível você está? | Turma 01 · NOKAHI EDU";
      description =
        "Fluência em IA tem três níveis: usar, decidir e liderar. Escolha a frase que parece com você ou faça o teste de 5 perguntas e veja por qual curso começar. Turma 01 começa em 25/01/2027.";
      keywords =
        "Ninguém nasce fluente, fluência em IA, curso de IA, letramento em IA, Do Dado ao Valor, MBA em estratégia de IA, NOKAHI EDU, Giselle Falcão";
    } else if (
      location === "/alem-do-hype" ||
      location.startsWith("/alem-do-hype/") ||
      location === "/teste-ia" ||
      location.startsWith("/teste-ia/")
    ) {
      title = "Além do Hype: o seu radar está pronto para um mundo com IA? | Teste gratuito · Giselle Falcão";
      description =
        "Teste gratuito de 4 minutos: fotos, textos e respostas de IA para você julgar. Descubra o seu Radar de IA em quatro dimensões (reconhecer, entender, conferir e usar) e o próximo passo que combina com você.";
      keywords =
        "teste de IA, foto ou IA, texto de IA ou de pessoa, letramento em IA, pensamento crítico, Além do Hype, Giselle Falcão";
    } else if (location === "/mba" || location.startsWith("/mba/")) {
      // Páginas de vendas da Turma 01 (NOKAHI EDU) — MBA Executivo
      title = "MBA Executivo em Estratégia de IA e Transformação Empresarial | NOKAHI EDU · Giselle Falcão";
      description =
        "MBA para quem decide e lidera IA: priorizar casos de uso, provar que a solução funciona, governar riscos e sair do piloto com um plano de 365 dias. 380 h em 12 meses, 100% on-line, sem programação. Certificado emitido pela Anhanguera, instituição credenciada pelo MEC.";
      keywords =
        "MBA em inteligência artificial, MBA estratégia de IA, MBA executivo em IA, pós-graduação em IA para líderes, transformação digital, governança de IA, NOKAHI EDU, Giselle Falcão";
      upsertJsonLd("nokahi-edu-oferta-schema", {
        "@context": "https://schema.org",
        "@graph": schemaOferta({
          nome: mba.nome,
          descricao: mba.sub,
          rota: "/mba",
          horas: 380,
          credencial: mba.certificado,
          precos: mba.precos,
          faq: mba.faq,
        }),
      });
    } else if (
      location === "/do-dado-ao-valor" ||
      location.startsWith("/do-dado-ao-valor/") ||
      location === "/extensao" ||
      location === "/extensao/"
    ) {
      // Páginas de vendas da Turma 01 (NOKAHI EDU) — extensão Do Dado ao Valor
      title = "Do Dado ao Valor: curso de extensão em Dados e IA, sem hype | NOKAHI EDU · Giselle Falcão";
      description =
        "Letramento em Dados e IA para decidir com critério: o que é um projeto de IA, quando ele dá retorno e como atuar na transformação. 40 h, 100% on-line, aulas de 3 a 12 minutos, sem programação, para quem tem graduação concluída em qualquer área. Certificado emitido pela Anhanguera, instituição credenciada pelo MEC.";
      keywords =
        "curso de IA, letramento em IA, curso de extensão em inteligência artificial, IA para gestores, ROI de IA, IA sem hype, Do Dado ao Valor, NOKAHI EDU, Giselle Falcão";
      upsertJsonLd("nokahi-edu-oferta-schema", {
        "@context": "https://schema.org",
        "@graph": schemaOferta({
          nome: doDadoAoValor.nomeCompleto,
          descricao: doDadoAoValor.sub,
          rota: "/do-dado-ao-valor",
          horas: 40,
          credencial: doDadoAoValor.certificado,
          precos: doDadoAoValor.precos,
          faq: doDadoAoValor.faq,
        }),
      });
    } else if (location === "/giselle/servicos") {
      title = "Consultoria e Soluções de IA em Produção | Giselle Falcão";
      description =
        "Consultoria PhD em IA industrial e ciência de dados — e as soluções em produção que ela entrega: SensorMonit, Curral AI, GreenSenti, EucaSmart e Pharos, com demos abertas.";
      keywords =
        "consultoria em inteligência artificial, consultoria de dados, IA industrial, digital twins, modelagem matemática, Giselle Falcão";
    } else if (location === "/giselle/sobre") {
      title = "Sobre a Dra. Giselle Couto Falcão | PhD em IA e Modelagem Matemática";
      description =
        "Trajetória, formação (2 doutorados), publicações e credenciais da Dra. Giselle Couto Falcão — e o livro Metodologia CEOD (Editora Sorian, 2026), com dossiê educacional.";
      keywords =
        "Giselle Couto Falcão, PhD inteligência artificial, doutora modelagem matemática, pesquisadora IA, Lattes, Google Scholar";
    } else if (location === "/giselle/contato") {
      title = "Contato | Giselle Falcão — IA e Ciência de Dados";
      description =
        "Fale com a Dra. Giselle Falcão: WhatsApp, e-mail ou agende uma reunião online de 30 minutos sobre consultoria, cursos, palestras e workshops.";
      keywords = "contato Giselle Falcão, agendar consultoria IA, palestra inteligência artificial, workshop dados";
    } else if (location === "/trilhas" || location === "/trilhas/" || location === "/giselle/trilhas") {
      title = "Trilhas de Carreira em Dados e IA — do Zero ao Arquiteto | Giselle Falcão";
      description =
        "Três degraus, um caminho: Trilha Analista de Dados (do zero, 98h), Trilha Cientista de Dados (96h) e a formação Arquiteto de Soluções, Dados & IA (480h). Comece grátis, na ordem certa.";
      keywords =
        "trilha analista de dados, trilha cientista de dados, carreira em dados, como começar em ciência de dados, curso gratuito dados e IA, Giselle Falcão";
    } else if (location === "/giselle/trilhas/analista-de-dados") {
      title = "Trilha Analista de Dados — Comece do Zero | Giselle Falcão";
      description =
        "4 cursos e 98h para se tornar Analista de Dados: fundamentos, análise estratégica, SQL de produção e estatística — com ferramentas gratuitas, direto no navegador. Comece grátis hoje.";
      keywords =
        "trilha analista de dados, curso analista de dados gratuito, aprender SQL do zero, dashboard, estatística para análise de dados, Giselle Falcão";
    } else if (location === "/giselle/trilhas/cientista-de-dados") {
      title = "Trilha Cientista de Dados — do Analisar ao Prever | Giselle Falcão";
      description =
        "3 cursos e 96h para evoluir de analista a cientista de dados: Machine Learning, IA aplicada com casos reais da indústria e do agro, e agentes de IA — do notebook à produção.";
      keywords =
        "trilha cientista de dados, curso machine learning, IA aplicada, agentes de IA, transição analista para cientista de dados, Giselle Falcão";
    } else if (location === "/giselle/trilha" || location === "/giselle/trilhas/arquiteto-dados-ia") {
      title = "Trilha Arquiteto de Soluções, Dados & IA — 480h Multicloud | Giselle Falcão";
      description =
        "Formação profissional de 480h em 10 cursos (rota acelerada de 300h): arquitetura de soluções, cloud multicloud, dados, MLOps, GenAI, FinOps e capstone com banca. Certificação por competências demonstradas.";
      keywords =
        "trilha arquiteto de soluções, formação arquiteto de dados, curso arquitetura de IA, multicloud, MLOps, GenAI, FinOps, capstone, Giselle Falcão";
    } else if (location === "/palestras" || location === "/giselle/palestras") {
      title = "Palestras e Formações Corporativas em Dados e IA | Giselle Falcão";
      description =
        "Palestras, workshops hands-on e programas corporativos com a Dra. Giselle Falcão: casos reais do agro, indústria e educação, do DATA BH ao Minas Summit. Proposta sob consulta.";
      keywords =
        "palestrante inteligência artificial, palestra dados e IA, workshop IA empresas, formação corporativa dados, keynote IA Brasil, Giselle Falcão";
    } else if (
      location === "/diagnostico-ia" ||
      location === "/giselle/diagnostico-ia" ||
      location === "/linkedin" ||
      location === "/linkedin/"
    ) {
      title = "Diagnóstico de Maturidade em IA — Teste Gratuito | Giselle Falcão";
      description =
        "Em 3 minutos, descubra o estágio da sua empresa em Dados, Tecnologia, Pessoas, Processos e Estratégia de IA — com resultado na hora e recomendações práticas.";
      keywords =
        "maturidade em IA, diagnóstico de IA, assessment inteligência artificial, maturidade de dados empresa, teste gratuito IA";
    } else if (
      location === "/privacidade" ||
      location === "/privacidade/" ||
      location === "/politica-de-privacidade" ||
      location === "/politica-de-privacidade/"
    ) {
      title = "Política de Privacidade | Giselle Falcão";
      description =
        "Como o site de Giselle Falcão coleta, usa e protege seus dados pessoais, em conformidade com a LGPD: formulários com consentimento, métricas anônimas e nenhum compartilhamento comercial.";
      keywords = "política de privacidade, LGPD, proteção de dados, Giselle Falcão";
    } else if (
      location === "/bio" ||
      location === "/bio/" ||
      location === "/youtube" ||
      location === "/youtube/"
    ) {
      title = "Giselle Falcão — Links";
      description =
        "Mentoria, diagnóstico, cursos gratuitos, trilhas de carreira, livro e palestras da Dra. Giselle Falcão — todos os caminhos em um só lugar.";
      keywords = "Giselle Falcão, links, mentoria dados e IA, cursos gratuitos, diagnóstico IA";
    } else if (
      location === "/lab" ||
      location === "/lab/" ||
      location === "/giselle/lab" ||
      location === "/giselle/lab/"
    ) {
      title = "Laboratório da Decisão — Da Dor à Produção | Giselle Falcão";
      description =
        "Três ferramentas de 5 minutos para destravar sua trajetória em Dados e IA ou o projeto parado da sua empresa: diagnóstico de prontidão, checklist anti agent-washing e roteiro de 30 dias. Resultado na hora, no celular.";
      keywords =
        "laboratório da decisão, diagnóstico IA, projeto de IA parado, agent washing, checklist agente de IA, roteiro 30 dias IA, prontidão em dados, Giselle Falcão";
    } else if (
      location === "/masterclass" ||
      location === "/masterclass/" ||
      location === "/giselle/masterclass"
    ) {
      title = "Masterclass Dados & IA na Prática — Turma Fundadora | Giselle Falcão";
      description =
        "3 horas ao vivo com a Dra. Giselle Falcão, em turma pequena, para construir junto o seu próximo passo em Dados & IA: transição de carreira com plano de 90 dias, IA que faz sentido na sua empresa, ou a formação certa. Turma fundadora com condição especial.";
      keywords =
        "masterclass dados e IA, transição de carreira dados, curso IA ao vivo, IA para empresas, pós-graduação dados e IA, mentoria dados, Giselle Falcão";
    } else if (location === "/kit" || location.startsWith("/kit/") || location === "/giselle/kit") {
      title = "Kit do Agente — Quem está aprendendo a dirigir? | Giselle Falcão";
      description =
        "Continuação da palestra 'A próxima interface do mundo não será um app: será um agente'. Três ferramentas para aplicar em minutos: Diagnóstico de Prontidão, Checklist das 5 Peças e Roteiro dos 30 Dias (método 4M). Sem cadastro — o resultado é seu.";
      keywords =
        "kit da palestra, quem está aprendendo a dirigir, agente de IA, diagnóstico de prontidão em IA, checklist agente de IA, método 4M, roteiro 30 dias IA, Giselle Falcão";
    } else if (
      location === "/trajetoria" ||
      location === "/trajetoria/" ||
      location === "/giselle/mentoria/trajetoria"
    ) {
      title = "Mentoria Trajetória em Dados & IA — Turma Fundadora | Giselle Falcão";
      description =
        "Mentoria prática de 4 semanas para iniciar, migrar ou reposicionar sua carreira em Dados e IA aproveitando a experiência que você já tem: direção, caso prático para portfólio e plano de 90 dias. 12 vagas + bolsas para mulheres.";
      keywords =
        "mentoria dados e IA, mentoria carreira em dados, transição de carreira tecnologia, turma fundadora, mentoria trajetória, projeto para portfólio dados, Giselle Falcão";
    } else if (location === "/mentoria" || location === "/giselle/mentoria") {
      title = "Mentoria em Dados e IA — para Mulheres e Homens | Giselle Falcão";
      description =
        "Mentoria com a Dra. Giselle Falcão para entrar, migrar ou crescer em Dados e IA: Turma Fundadora aberta a todos, Impulso Dela IA dedicado às mulheres e acompanhamento individual sob diagnóstico.";
      keywords =
        "mentoria dados e IA, mentoria carreira tecnologia, mentoria individual dados, transição de carreira, Impulso Dela IA, Mentoria Trajetória, Giselle Falcão";
    } else if (location === "/impulso" || location === "/giselle/mentoria/impulso") {
      title = "Impulso Dela IA — Mentoria para Mulheres em Dados e IA | Giselle Falcão";
      description =
        "Direção, conhecimento e confiança para construir uma carreira possível em tecnologia. Mentoria em grupo e individual para mulheres que desejam entrar, migrar ou crescer em Dados e IA — com a Dra. Giselle Falcão.";
      keywords =
        "mentoria mulheres tecnologia, mentoria dados e IA, carreira em dados, transição de carreira mulher, Impulso Dela IA, Giselle Falcão";
    } else if (location === "/livro" || location === "/livro/") {
      title = "Onde comprar — Metodologia CEOD | Giselle Falcão";
      description =
        "Escolha onde comprar o livro Metodologia CEOD: Amazon, Mercado Livre, umLivro ou direto com a Editora Sorian. A revolução data-driven na recomposição da aprendizagem.";
      keywords = "comprar Metodologia CEOD, livro Giselle Falcão Amazon, Mercado Livre, umLivro, Editora Sorian";
    } else if (location === "/palestra") {
      title = "Continue sua jornada | Palestras da Giselle Falcão";
      description =
        "Você assistiu a uma palestra da Giselle Falcão? Responda em 2 minutos e destrave a jornada completa: redes, livro Metodologia CEOD, soluções de IA e cursos gratuitos.";
      keywords = "palestra Giselle Falcão, questionário, cursos gratuitos de dados e IA";
    } else if (location === "/databh") {
      title = "Da Query ao Modelo — Trilha de 30 dias | DATA BH · SQL Saturday 2026";
      description =
        "Continuação da palestra da Giselle Falcão no DATA BH: responda em 2 minutos e libere o treinamento gratuito de 4 semanas — do SQL ao modelo de ML em produção, na Databricks Free Edition.";
      keywords = "DATA BH, SQL Saturday 2026, Da Query ao Modelo, Giselle Falcão, Databricks Free Edition, curso ML SQL";
    } else if (location === "/interesse" || location === "/giselle/interesse") {
      title = "Pesquisa de Interesse — Cursos de Dados e IA | Giselle Falcão Academy";
      description =
        "Conte em 2 minutos o que você quer aprender sobre dados e IA. Suas respostas ajudam a criar cursos gratuitos e acessíveis, no formato certo para você.";
      keywords = "pesquisa de interesse, curso de dados, curso de IA, curso gratuito, Giselle Falcão Academy";
    } else if (location === "/giselle/livro/dossie") {
      const isDossie = location === "/giselle/livro/dossie";
      title = isDossie
        ? "Dossiê Educacional — Metodologia CEOD | Giselle Falcão"
        : "Metodologia CEOD — Livro de Giselle Falcão (Editora Sorian, 2026)";
      description = isDossie
        ? "Dossiê técnico da Metodologia CEOD para secretarias, escolas e editais: fundamentação científica, evidências de impacto (estudo SAEB em Goiás) e implementação."
        : "Livro Metodologia CEOD: a revolução data-driven na recomposição da aprendizagem. IA, psicometria e modelagem matemática validadas sobre milhões de registros do SAEB. Editora Sorian, 2026.";
      keywords =
        "Metodologia CEOD, livro Giselle Falcão, recomposição da aprendizagem, IA na educação, BNCC, SAEB, Editora Sorian, Conhecimento Evolutivo Orientado por Dados";

      upsertJsonLd("giselle-book-schema", {
        "@context": "https://schema.org",
        "@type": "Book",
        name: "Metodologia CEOD: a revolução data-driven na recomposição da aprendizagem",
        author: { "@type": "Person", name: "Giselle Couto Falcão" },
        publisher: { "@type": "Organization", name: "Editora Sorian" },
        inLanguage: "pt-BR",
        datePublished: "2026",
        numberOfPages: 184,
        isbn: "978-65-5453-849-7",
        bookFormat: "https://schema.org/EBook",
        identifier: [
          {
            "@type": "PropertyValue",
            propertyID: "ISBN digital",
            value: "978-65-5453-849-7",
          },
          {
            "@type": "PropertyValue",
            propertyID: "ISBN impresso",
            value: "978-65-5453-847-3",
          },
          {
            "@type": "PropertyValue",
            propertyID: "DOI informado na obra",
            value: "10.54466/sorianed.978-65-5453-849-7",
          },
        ],
        about: [
          "Inteligência artificial na educação",
          "Recomposição da aprendizagem",
          "Psicometria",
          "Modelagem matemática",
          "BNCC",
          "SAEB",
        ],
        url: "https://www.coutofalcao.com/giselle/livro",
      });
    } else if (location === "/ai-os") {
      title = "AI/OS Interface Prototype | Couto Falcão";
      description =
        "Protótipo visual AI/OS para portfólio institucional focado em IA, inovação, dados e engenharia matemática, com hero monumental e módulo inicial de geometria de precisão.";
      keywords =
        "AI/OS interface, portfolio IA, inovação, dados, engenharia matemática, GSAP, Three.js, geometria de precisão";
    } else if (location === minasSummitFaqMeta.slug) {
      title = minasSummitFaqMeta.title;
      description = minasSummitFaqMeta.description;
      keywords = minasSummitFaqMeta.keywords;

      upsertJsonLd("minas-summit-faq-schema", {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: minasSummitFaqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      });

      upsertJsonLd("minas-summit-speaker-schema", {
        "@context": "https://schema.org",
        "@type": "Person",
        name: "Giselle Couto Falcão",
        url: new URL(minasSummitFaqMeta.slug, origin).toString(),
        sameAs: [minasSummitSocialLinks.linkedin],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "business inquiries",
          url: minasSummitSocialLinks.whatsapp,
        },
      });
    } else if (location === "/giselle") {
      title = "Giselle Couto Falcão | IA Industrial, Modelagem Matemática e Ciência de Dados";
      description =
        "IA industrial, modelagem matemática e ciência de dados para decisões críticas. Pesquisadora e consultora PhD com atuação em visão computacional, digital twins, logística, saúde, educação, indústria e setor público.";
      keywords =
        "Giselle Couto Falcão, IA industrial, visão computacional, digital twins, modelagem matemática, ciência de dados aplicada, decisões críticas, consultora PhD, indústria, logística, saúde, educação, setor público";

      upsertJsonLd("giselle-person-schema", {
        "@context": "https://schema.org",
        "@type": "Person",
        name: "Giselle Couto Falcão",
        url: "https://www.coutofalcao.com/giselle",
        jobTitle: "Pesquisadora e consultora PhD em IA industrial, modelagem matemática e ciência de dados aplicada",
        description:
          "Giselle Falcão — palestras e treinamentos que ajudam equipes a aplicar Dados e Inteligência Artificial no trabalho, com uso responsável e resultados mensuráveis. Orienta empresas sobre o uso adequado de IA — do diagnóstico da dor de negócio à escolha de abordagens além dos LLMs. Pesquisadora e consultora PhD, autora do livro Metodologia CEOD, fundadora da NOKAHI Consultoria em IA e Ciência de Dados; o site coutofalcao.com concentra sua atuação pessoal (palestras, mentorias, cursos e consultoria).",
        affiliation: {
          "@type": "Organization",
          name: "NOKAHI Consultoria em IA e Ciência de Dados",
        },
        knowsAbout: [
          "Orientação estratégica em IA para empresas",
          "Formação de lideranças e times em Dados e IA",
          "IA Industrial",
          "Visão Computacional",
          "Digital Twins",
          "Modelagem Matemática",
          "Ciência de Dados Aplicada",
          "Machine Learning",
          "Sistemas de Decisão",
          "Otimização Operacional",
          "Logística",
          "Saúde orientada por dados",
          "Educação baseada em dados",
          "Setor público",
        ],
        hasCredential: [
          {
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "PhD",
            educationalLevel: "Doctorate",
            abstract: "Doutorado em Modelagem Matemática e Computacional",
          },
          {
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "PhD",
            educationalLevel: "Doctorate",
            abstract: "Doutorado em Matemática do Clima",
          },
        ],
        alumniOf: [
          { "@type": "CollegeOrUniversity", name: "CEFET-MG" },
          { "@type": "CollegeOrUniversity", name: "Sorbonne University" },
          { "@type": "CollegeOrUniversity", name: "University of Hartford" },
        ],
        sameAs: [
          "https://www.linkedin.com/in/giselle-falcao-phd/",
          "https://www.instagram.com/gisellecfalcao",
          "https://github.com/giselleCouto",
          "https://scholar.google.com.br/citations?hl=pt-BR&user=ljBj6GMAAAAJ",
          "http://lattes.cnpq.br/7661015485905669",
        ],
      });

      upsertJsonLd("giselle-faq-schema", {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question.pt,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer.pt,
          },
        })),
      });

      upsertJsonLd("giselle-case-studies-schema", {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Cases de IA industrial, modelagem matemática e ciência de dados aplicada de Giselle Couto Falcão",
        itemListElement: caseStudies.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: item.title.pt,
            description: `${item.result.pt} ${item.proof.pt}`,
            about: item.sector.pt,
            keywords: item.tags.join(", "),
          },
        })),
      });

      upsertJsonLd("giselle-insights-schema", {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Insights editoriais de Giselle Couto Falcão sobre IA industrial, modelagem matemática e ciência de dados aplicada",
        itemListElement: insightArticles.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Article",
            headline: item.title.pt,
            description: item.excerpt.pt,
            articleSection: item.category.pt,
            audience: item.audience.pt,
            author: {
              "@type": "Person",
              name: "Giselle Couto Falcão",
            },
          },
        })),
      });
    } else if (location === "/jade") {
      title = "Jade | Posicionamento, Narrativa e Presença de Marca";
      description =
        "Persona Jade por Couto Falcão: uma frente voltada a posicionamento autoral, narrativa, presença pública e construção estratégica de imagem e marca.";
      keywords = "Jade, posicionamento, narrativa, presença de marca, Couto Falcão";
    }

    // Painel protegido: fora do índice dos buscadores.
    const isPainel = location.startsWith("/painel") || location.startsWith("/giselle/painel");
    if (isPainel) {
      title = "Painel do Funil | Giselle Falcão";
      description = "Área restrita.";
    }
    // Páginas pós-compra da Voomp (upsell e obrigado): só para quem acabou de comprar.
    const isObrigado = location.startsWith("/obrigado/");
    if (isObrigado) {
      title = "Inscrição confirmada | NOKAHI EDU · Giselle Falcão";
      description = "Confirmação de inscrição na Turma 01 da NOKAHI EDU.";
    }

    document.title = title;
    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta('meta[name="keywords"]', "name", "keywords", keywords);
    upsertMeta(
      'meta[name="robots"]',
      "name",
      "robots",
      isPainel || isObrigado ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );
    upsertMeta('meta[property="og:type"]', "property", "og:type", "website");
    upsertMeta('meta[property="og:locale"]', "property", "og:locale", "pt_BR");
    upsertMeta('meta[property="og:site_name"]', "property", "og:site_name", "Couto Falcão");
    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    upsertMeta('meta[property="og:description"]', "property", "og:description", description);
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    upsertMeta('meta[property="og:image"]', "property", "og:image", "https://www.coutofalcao.com/brand/og-card.jpg");
    upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", "https://www.coutofalcao.com/brand/og-card.jpg");
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
    upsertCanonical(canonicalUrl);
  }, [location]);

  return null;
}

function IdentityHub() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--bg-obsidian)] text-slate-100">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(37,167,167,0.16),_transparent_28%),radial-gradient(circle_at_80%_20%,_rgba(187,123,72,0.14),_transparent_22%),linear-gradient(180deg,_rgba(5,13,20,1),_rgba(6,16,24,1))]" />
        <div className="grid-overlay absolute inset-0" />
      </div>

      <section className="relative container flex min-h-screen flex-col justify-between py-8 sm:py-10 lg:py-14">
        <header className="flex flex-col gap-8 border-b border-white/8 pb-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-300/18 bg-teal-300/6 px-4 py-1.5 text-[0.72rem] font-medium uppercase tracking-[0.34em] text-teal-200">
              <span className="size-1.5 rounded-full bg-[var(--accent-copper)]" />
              Hub de Identidade
            </div>
            <h1 className="mt-6 max-w-2xl font-display text-5xl leading-[0.95] tracking-tight text-[var(--text-ivory)] sm:text-6xl lg:text-[5rem]">
              Couto Falcão
            </h1>
            <p className="mt-6 max-w-3xl text-xl leading-9 text-slate-200 sm:text-2xl sm:leading-10">
              Inteligência, estratégia e identidade reunidas em um único domínio. Escolha a frente de atuação que deseja explorar e entre em uma experiência desenhada para comunicar repertório, direção e presença.
            </p>
          </div>

          <div className="max-w-xl rounded-[2rem] border border-white/10 bg-white/[0.04] p-7 backdrop-blur-xl">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-slate-400">Arquitetura editorial</p>
            <p className="mt-5 text-[1.45rem] leading-9 text-slate-200">
              A raiz do site funciona como seletor curatorial. Cada rota preserva a marca-mãe, mas desenvolve uma voz própria, um ritmo visual distinto e um posicionamento profissional claramente reconhecível.
            </p>
          </div>
        </header>

        <div className="grid gap-6 py-10 lg:grid-cols-[1.08fr_0.92fr] lg:py-14">
          <Link href="/giselle" className="group rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(14,28,40,0.94),rgba(8,18,28,0.98))] p-7 shadow-[0_30px_100px_rgba(0,0,0,0.35)] transition duration-500 hover:-translate-y-1 hover:border-teal-300/35 hover:shadow-[0_35px_120px_rgba(10,18,28,0.48)] sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.78rem] font-semibold uppercase tracking-[0.34em] text-teal-300">Giselle</p>
                <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.05] text-[var(--text-ivory)] sm:text-[3.75rem]">
                  IA industrial, modelagem matemática e ciência de dados aplicada
                </h2>
              </div>
              <div className="mt-1 rounded-full border border-white/10 bg-white/5 p-3 text-[var(--accent-copper)]">
                <BrainCircuit className="size-5" />
              </div>
            </div>

            <p className="mt-7 max-w-2xl text-[1.32rem] leading-9 text-slate-300">
              Portfólio técnico-institucional para empresas, universidades, setor público e ecossistemas de inovação, com ênfase em machine learning, matemática computacional, pesquisa aplicada e matemática do clima.
            </p>

            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {[
                "IA industrial e visão computacional",
                "Digital twins e inteligência operacional",
                "Modelagem matemática computacional",
                "Publicações, experiência e credenciais",
              ].map((item) => (
                <div key={item} className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] px-5 py-4 text-[1rem] text-slate-200">
                  {item}
                </div>
              ))}
            </div>

            <div className="mt-10 inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.24em] text-slate-300">
              Explorar Giselle
              <span className="rounded-full border border-white/10 bg-white/5 p-2 transition duration-500 group-hover:translate-x-1 group-hover:border-teal-300/40">
                <ArrowRight className="size-4" />
              </span>
            </div>
          </Link>

          <Link href="/jade" className="group rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(26,14,40,0.94),rgba(18,8,28,0.98))] p-7 shadow-[0_30px_100px_rgba(0,0,0,0.35)] transition duration-500 hover:-translate-y-1 hover:border-fuchsia-300/35 hover:shadow-[0_35px_120px_rgba(24,10,28,0.52)] sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.78rem] font-semibold uppercase tracking-[0.34em] text-fuchsia-200">Jade</p>
                <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.05] text-[var(--text-ivory)] sm:text-[3.6rem]">
                  Persona de presença, linguagem e posicionamento autoral
                </h2>
              </div>
              <div className="mt-1 rounded-full border border-white/10 bg-white/5 p-3 text-fuchsia-200">
                <Sparkles className="size-5" />
              </div>
            </div>

            <p className="mt-7 max-w-2xl text-[1.32rem] leading-9 text-slate-300">
              Uma frente complementar, orientada à narrativa, marca pessoal e direção criativa estratégica, concebida para ampliar alcance, magnetismo comunicacional e repertório de imagem sem romper com a sofisticação da marca Couto Falcão.
            </p>

            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {[
                "Brand voice e expressão autoral",
                "Presença pública e narrativa",
                "Estratégia de imagem e sofisticação visual",
                "Comunicação de alta lembrança",
              ].map((item) => (
                <div key={item} className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] px-5 py-4 text-[1rem] text-slate-200">
                  {item}
                </div>
              ))}
            </div>

            <div className="mt-10 inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.24em] text-slate-300">
              Explorar Jade
              <span className="rounded-full border border-white/10 bg-white/5 p-2 transition duration-500 group-hover:translate-x-1 group-hover:border-fuchsia-300/40">
                <ArrowRight className="size-4" />
              </span>
            </div>
          </Link>
        </div>

        <footer className="flex flex-col gap-4 border-t border-white/8 pt-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>Couto Falcão estrutura presença, profundidade e direção para frentes autorais e institucionais.</p>
          <div className="flex items-center gap-2 text-slate-300">
            <Orbit className="size-4 text-teal-300" />
            <span>Hub editorial com rotas posicionadas para autoridade e narrativa.</span>
          </div>
        </footer>
      </section>
    </main>
  );
}

function JadeProfile() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--bg-obsidian)] text-slate-100">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(167,37,124,0.16),_transparent_28%),radial-gradient(circle_at_78%_18%,_rgba(115,74,187,0.16),_transparent_22%),linear-gradient(180deg,_rgba(7,12,24,1),_rgba(8,9,16,1))]" />
        <div className="grid-overlay absolute inset-0" />
      </div>

      <section className="relative container flex min-h-screen flex-col justify-between py-8 sm:py-10 lg:py-14">
        <header className="flex flex-col gap-8 border-b border-white/8 pb-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-300/8 px-4 py-1.5 text-[0.72rem] font-medium uppercase tracking-[0.34em] text-fuchsia-200">
              <span className="size-1.5 rounded-full bg-[var(--accent-copper)]" />
              VOLTAR AO HUB
            </Link>
            <h1 className="mt-6 max-w-2xl font-display text-5xl leading-[0.95] tracking-tight text-[var(--text-ivory)] sm:text-6xl lg:text-[4.8rem]">
              Jade
            </h1>
            <p className="mt-6 max-w-3xl text-xl leading-9 text-slate-200 sm:text-2xl sm:leading-10">
              Persona de presença, sofisticação narrativa e direção autoral. Uma frente desenhada para linguagem, imagem e magnetismo de marca.
            </p>
          </div>

          <div className="max-w-xl rounded-[2rem] border border-white/10 bg-white/[0.04] p-7 backdrop-blur-xl">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-slate-400">Arquitetura de presença</p>
            <p className="mt-5 text-[1.45rem] leading-9 text-slate-200">
              Jade foi concebida como uma extensão autoral complementar: uma linguagem própria, construída para imagem, presença e inteligência comunicacional.
            </p>
          </div>
        </header>

        <div className="grid gap-6 py-10 lg:grid-cols-[0.92fr_1.08fr] lg:py-14">
          <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(26,14,40,0.94),rgba(18,8,28,0.98))] p-7 shadow-[0_30px_100px_rgba(0,0,0,0.35)] sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.78rem] font-semibold uppercase tracking-[0.34em] text-fuchsia-200">POSICIONAMENTO</p>
                <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.05] text-[var(--text-ivory)] sm:text-[3.5rem]">
                  Linguagem, imagem e narrativa como ativos estratégicos
                </h2>
              </div>
              <div className="mt-1 rounded-full border border-white/10 bg-white/5 p-3 text-fuchsia-200">
                <Sparkles className="size-5" />
              </div>
            </div>

            <p className="mt-7 max-w-2xl text-[1.32rem] leading-9 text-slate-300">
              A persona Jade articula sensibilidade estética, repertório simbólico e clareza de posicionamento para construir uma presença pública memorável, sofisticada e coerente.
            </p>

            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {[
                "Direção criativa e narrativa autoral",
                "Expressão pública com magnetismo",
                "Identidade refinada para marca pessoal",
                "Presença visual com alta coerência",
              ].map((item) => (
                <div key={item} className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] px-5 py-4 text-[1rem] text-slate-200">
                  {item}
                </div>
              ))}
            </div>

            <div className="mt-10 inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.24em] text-slate-300">
              Linguagem com direção
              <span className="rounded-full border border-white/10 bg-white/5 p-2">
                <ArrowRight className="size-4" />
              </span>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(7,12,24,0.94),rgba(10,12,20,0.98))] p-7 shadow-[0_30px_100px_rgba(0,0,0,0.35)] sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.78rem] font-semibold uppercase tracking-[0.34em] text-teal-200">CONTINUIDADE DE MARCA</p>
                <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.05] text-[var(--text-ivory)] sm:text-[3.25rem]">
                  Uma voz própria sem romper com a assinatura Couto Falcão
                </h2>
              </div>
              <div className="mt-1 rounded-full border border-white/10 bg-white/5 p-3 text-teal-200">
                <BrainCircuit className="size-5" />
              </div>
            </div>

            <p className="mt-7 max-w-2xl text-[1.32rem] leading-9 text-slate-300">
              A coexistência entre Giselle e Jade permite expandir território simbólico sem dispersão. O resultado é uma arquitetura de identidades com coerência, respiro narrativo e grande capacidade de diferenciação.
            </p>

            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {[
                "Ecossistema de presença e sofisticação",
                "Narrativa com densidade e lembrança",
                "Arquitetura visual integrada",
                "Clareza estratégica de posicionamento",
              ].map((item) => (
                <div key={item} className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] px-5 py-4 text-[1rem] text-slate-200">
                  {item}
                </div>
              ))}
            </div>

            <div className="mt-10 inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.24em] text-slate-300">
              Arquitetura complementar
              <span className="rounded-full border border-white/10 bg-white/5 p-2">
                <ArrowRight className="size-4" />
              </span>
            </div>
          </div>
        </div>

        <footer className="flex flex-col gap-4 border-t border-white/8 pt-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>Jade amplia a presença pública com sofisticação, coerência e direção narrativa.</p>
          <div className="flex items-center gap-2 text-slate-300">
            <Sparkles className="size-4 text-fuchsia-200" />
            <span>Uma rota pensada para magnetismo, repertório e expressão autoral.</span>
          </div>
        </footer>
      </section>
    </main>
  );
}

function Router() {
  return (
    <>
      <RouteSeo />
      <Switch>
        <Route path="/" component={IdentityHub} />
        <Route path="/giselle/cursos" component={CourseCatalog} />
        <Route path="/giselle/cursos/trilha" component={() => <GiselleCourses view="overview" />} />
        <Route path="/giselle/cursos/checkout" component={() => <GiselleCourses view="checkout" />} />
        <Route path="/giselle/cursos/lab" component={() => <GiselleCourses view="lab" />} />
        <Route path="/giselle/cursos/meus-cursos" component={() => <GiselleCourses view="dashboard" />} />
        <Route path="/giselle/cursos/:slug">
          {(params) => <CoursePlayer slug={params.slug ?? ""} />}
        </Route>
        {/* Soluções agora vive dentro de Serviços */}
        <Route path="/giselle/solucoes">{() => <Redirect to="/giselle/servicos" replace />}</Route>
        <Route path="/interesse">{() => <GiselleInteresse />}</Route>
        <Route path="/giselle/interesse">{() => <GiselleInteresse />}</Route>
        <Route path="/livro" component={GiselleLivroComprar} />
        <Route path="/mentoria" component={GiselleMentoriaHub} />
        <Route path="/giselle/mentoria" component={GiselleMentoriaHub} />
        <Route path="/impulso" component={GiselleMentoria} />
        <Route path="/giselle/mentoria/impulso" component={GiselleMentoria} />
        <Route path="/bio">{() => <GiselleBio />}</Route>
        {/* Link do canal e das descrições do YouTube: visita/lead com source="youtube" */}
        <Route path="/youtube">{() => <GiselleBio canal="youtube" />}</Route>
        <Route path="/youtube/">{() => <GiselleBio canal="youtube" />}</Route>
        <Route path="/privacidade" component={GisellePrivacidade} />
        <Route path="/politica-de-privacidade" component={GisellePrivacidade} />
        <Route path="/lab" component={GiselleLab} />
        <Route path="/giselle/lab" component={GiselleLab} />
        <Route path="/masterclass" component={GiselleMasterclass} />
        <Route path="/giselle/masterclass" component={GiselleMasterclass} />
        <Route path="/painel/estudantes" component={GiselleEstudantes} />
        <Route path="/giselle/painel/estudantes" component={GiselleEstudantes} />
        <Route path="/painel/whatsapp" component={GiselleWhatsapp} />
        <Route path="/painel/estudo-ia" component={GiselleEstudoIA} />
        <Route path="/giselle/painel/whatsapp" component={GiselleWhatsapp} />
        <Route path="/painel/alunos" component={GiselleEstudantes} />
        <Route path="/giselle/painel/alunos" component={GiselleEstudantes} />
        <Route path="/painel" component={GisellePainel} />
        <Route path="/giselle/painel" component={GisellePainel} />
        <Route path="/kit">{() => <GiselleKit tool="home" />}</Route>
        <Route path="/giselle/kit">{() => <GiselleKit tool="home" />}</Route>
        <Route path="/kit/diagnostico">{() => <GiselleKit tool="diagnostico" />}</Route>
        <Route path="/kit/checklist">{() => <GiselleKit tool="checklist" />}</Route>
        <Route path="/kit/roteiro">{() => <GiselleKit tool="roteiro" />}</Route>
        <Route path="/trajetoria" component={GiselleTrajetoria} />
        <Route path="/giselle/mentoria/trajetoria" component={GiselleTrajetoria} />
        <Route path="/palestras" component={GisellePalestras} />
        <Route path="/giselle/palestras" component={GisellePalestras} />
        <Route path="/diagnostico-ia">{() => <GiselleDiagnosticoIA />}</Route>
        <Route path="/giselle/diagnostico-ia">{() => <GiselleDiagnosticoIA />}</Route>
        {/* Porta de entrada do LinkedIn (B2B): mesmo diagnóstico, lead marcado com source="linkedin" */}
        <Route path="/linkedin">{() => <GiselleDiagnosticoIA source="linkedin" />}</Route>
        <Route path="/linkedin/">{() => <GiselleDiagnosticoIA source="linkedin" />}</Route>
        <Route path="/palestra">
          {() => (
            <GiselleInteresse
              source="palestra"
              journey
              headline="Que bom ter você aqui! 🚀"
              intro="Você acabou de assistir a uma palestra da Giselle Falcão. Responda em 2 minutos — suas respostas moldam os próximos conteúdos — e destrave sua jornada: redes, livro, soluções e os cursos gratuitos."
            />
          )}
        </Route>
        <Route path="/databh">
          {() => (
            <GiselleInteresse
              source="databh-sqlsaturday-2026"
              next="/giselle/cursos/da-query-ao-modelo"
              headline="Bem-vindo(a) à sua trilha de 30 dias 🚀"
              intro="Você assistiu à palestra 'Da Query ao Modelo' no DATA BH · SQL Saturday. Responda em 2 minutos e libere o treinamento introdutório de 4 semanas — com o notebook da palestra, o plano S1–S4 e os quatro tropeços já vacinados."
            />
          )}
        </Route>
        <Route path="/giselle/trilha" component={GiselleTrilha} />
        <Route path="/trilhas" component={GiselleTrilhas} />
        <Route path="/giselle/trilhas" component={GiselleTrilhas} />
        <Route path="/giselle/trilhas/arquiteto-dados-ia" component={GiselleTrilha} />
        {trilhasCarreira.map((t) => (
          <Route key={t.slug} path={`/giselle/trilhas/${t.slug}`}>
            {() => <GiselleTrilhaCarreira trilha={t} />}
          </Route>
        ))}
        <Route path="/giselle/livro/dossie" component={GiselleDossie} />
        {/* A página do livro agora vive dentro de Sobre (compra: /livro; dossiê segue próprio) */}
        <Route path="/giselle/livro">{() => <Redirect to="/giselle/sobre" replace />}</Route>
        <Route path="/empresas" component={GiselleIAEmpresas} />
        <Route path="/giselle/ia-para-empresas" component={GiselleIAEmpresas} />
        <Route path="/giselle/programas-executivos" component={GiselleProgramasExecutivos} />
        {/* Artigos (conteúdo em lib/artigos.ts; snapshot para robôs em scripts/prerender.ts) */}
        <Route path="/artigos">{() => <GiselleArtigo />}</Route>
        <Route path="/artigos/:slug">{(params) => <GiselleArtigo slug={params.slug} />}</Route>
        {/* Inscrição na aula ao vivo de 9/12 (live 2); /aula/<canal>?c=<grupo> carimba a origem */}
        <Route path="/aula">{() => <GiselleAula />}</Route>
        <Route path="/aula/:canal">{(params) => <GiselleAula canal={params.canal} />}</Route>
        <Route path="/fluente">{() => <GiselleFluente />}</Route>
        <Route path="/kit-letramento">{() => <GiselleFluente />}</Route>
        <Route path="/fluente/:canal">{(params) => <GiselleFluente canal={params.canal} />}</Route>
        {/* Páginas de vendas da Turma 01 (NOKAHI EDU); /<rota>/<canal> carimba a origem */}
        <Route path="/mba">{() => <GiselleMba />}</Route>
        <Route path="/mba/:canal">{(params) => <GiselleMba canal={params.canal} />}</Route>
        <Route path="/do-dado-ao-valor">{() => <GiselleDoDadoAoValor />}</Route>
        <Route path="/extensao">{() => <GiselleDoDadoAoValor />}</Route>
        <Route path="/do-dado-ao-valor/:canal">{(params) => <GiselleDoDadoAoValor canal={params.canal} />}</Route>
        {/* Fluente em IA completo (Turma 01): entrada própria do curso; /<canal> carimba a origem */}
        <Route path="/fluente-completo">{() => <GiselleFluenteCompleto />}</Route>
        <Route path="/fluente-completo/:canal">{(params) => <GiselleFluenteCompleto canal={params.canal} />}</Route>
        {/* Lançamento "Ninguém nasce fluente" (Turma 01); /nivel/<canal> carimba a origem */}
        <Route path="/ninguem-nasce-fluente">{() => <GiselleNinguemNasceFluente />}</Route>
        <Route path="/nivel">{() => <GiselleNinguemNasceFluente />}</Route>
        <Route path="/nivel/:canal">{(params) => <GiselleNinguemNasceFluente canal={params.canal} />}</Route>
        {/* Teste "Além do Hype" (isca + estudo); /teste-ia/<canal> carimba a origem */}
        <Route path="/alem-do-hype">{() => <GiselleAlemDoHype />}</Route>
        <Route path="/teste-ia">{() => <GiselleAlemDoHype />}</Route>
        <Route path="/teste-ia/:canal">{(params) => <GiselleAlemDoHype canal={params.canal} />}</Route>
        {/* Pós-compra da Voomp (Turma 01): upsell do Fluente e páginas de obrigado, fora do índice */}
        <Route path="/obrigado/fluente/confirmado">{() => <GiselleObrigado pagina="fluente-confirmado" />}</Route>
        <Route path="/obrigado/fluente">{() => <GiselleObrigado pagina="fluente" />}</Route>
        <Route path="/obrigado/do-dado-ao-valor">{() => <GiselleObrigado pagina="do-dado-ao-valor" />}</Route>
        <Route path="/programas-executivos" component={GiselleProgramasExecutivos} />
        <Route path="/nokahi-edu" component={GiselleProgramasExecutivos} />
        <Route path="/giselle/servicos" component={GiselleServicos} />
        <Route path="/giselle/sobre" component={GiselleSobre} />
        <Route path="/giselle/contato" component={GiselleContato} />
        <Route path="/giselle/completo" component={() => <PortfolioSite />} />
        <Route path="/giselle" component={GiselleHome} />
        <Route path="/ai-os" component={AiOsExperience} />
        <Route path={minasSummitFaqMeta.slug} component={MinasSummitFaq} />
        <Route path="/jade" component={JadeProfile} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
