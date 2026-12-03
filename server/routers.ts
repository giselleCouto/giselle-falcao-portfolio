import { createHash, timingSafeEqual } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { ENV } from "./_core/env";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { notifyOwner } from "./_core/notification";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { estudoIaInputSchema, exportarEstudo, registrarRespostaEstudo } from "./estudoIa";
import {
  createAiMaturity,
  createCourseInterest,
  createLeadContact,
  createMentoriaDiagnostico,
  createPageVisit,
  createPalestraPedido,
  getLeadDigest,
  getPainelFunil,
  createTrajetoriaCandidatura,
  listAiMaturity,
  listMentoriaDiagnostico,
  listPageVisits,
  listPalestraPedidos,
  listTrajetoriaCandidatura,
  getCourseAccessForUser,
  getUserById,
  listAcademyStudents,
  listCourseInterest,
  listCourseLessonProgress,
  listCourseProgress,
  listLeadContacts,
  upsertAcademyStudent,
  upsertCourseCheckout,
  upsertCourseLessonProgressRecord,
  upsertCourseProgressRecord,
} from "./db";
import {
  COURSE_PRICE_CENTS,
  COURSE_SLUG,
  COURSE_TITLE,
  FREE_MODULE_IDS,
  createCourseCheckoutSession,
  isFreeModule,
} from "./coursePayments";
import {
  COURSE_CERTIFICATE_PATH,
  hasCompletedCourseCertificate,
  hasCompletedModuleLessons,
} from "./courseCertificate";

// Guarda dos endpoints de token (digest/painel): comparação em tempo constante
// (hash de ambos os lados iguala o comprimento) + freio simples de força bruta
// — após 30 chaves erradas em 10 minutos, o endpoint responde 429 até a janela
// esvaziar. Estado em memória: suficiente para a instância única do Railway.
let falhasDeToken: number[] = [];
const JANELA_FALHAS_MS = 10 * 60 * 1000;
const MAX_FALHAS = 30;

function guardaDeToken(token: string) {
  const agora = Date.now();
  falhasDeToken = falhasDeToken.filter((t) => agora - t < JANELA_FALHAS_MS);
  if (falhasDeToken.length >= MAX_FALHAS) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Muitas tentativas. Aguarde alguns minutos.",
    });
  }
  const valido =
    Boolean(ENV.digestToken) &&
    timingSafeEqual(
      createHash("sha256").update(token).digest(),
      createHash("sha256").update(ENV.digestToken ?? "").digest()
    );
  if (!valido) {
    falhasDeToken.push(agora);
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Chave de acesso inválida" });
  }
}

const leadInputSchema = z
  .object({
    route: z.string().trim().min(1).max(64),
    persona: z.string().trim().min(1).max(64),
    name: z.string().trim().min(2).max(160),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    organization: z.string().trim().max(200).optional().or(z.literal("")),
    businessArea: z.string().trim().max(160).optional().or(z.literal("")),
    interest: z.string().trim().max(120).optional().or(z.literal("")),
    message: z.string().trim().min(12).max(4000),
    source: z.string().trim().max(120).optional(),
    campaign: z.string().trim().max(120).optional().or(z.literal("")),
    howFound: z.string().trim().max(80).optional().or(z.literal("")),
  })
  .superRefine((input, ctx) => {
    const isMinasSummitLead = input.route === "/minas-summit" || input.source?.includes("minas-summit");

    if (!isMinasSummitLead) return;

    const phoneDigits = (input.phone ?? "").replace(/\D/g, "");

    if (!input.phone?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Telefone é obrigatório para contatos do Minas Summit.",
      });
    } else if (phoneDigits.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Informe um telefone válido com DDD.",
      });
    }

    if (!input.businessArea?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["businessArea"],
        message: "Área de negócio é obrigatória para contatos do Minas Summit.",
      });
    }
  });

const studentInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(320),
  whatsapp: z.string().trim().max(40).optional().or(z.literal("")),
  role: z.string().trim().max(160).optional().or(z.literal("")),
  organization: z.string().trim().max(200).optional().or(z.literal("")),
  courseSlug: z.string().trim().max(120).optional().or(z.literal("")),
  interestWorkshop: z.boolean().optional(),
  interestTalks: z.boolean().optional(),
  interestConsulting: z.boolean().optional(),
  goals: z.string().trim().max(2000).optional().or(z.literal("")),
  consent: z.boolean().refine((value) => value === true, {
    message: "É preciso aceitar a política de contato para criar o perfil.",
  }),
});

const UF_REGIONS: Record<string, string> = {
  AC: "Norte", AM: "Norte", AP: "Norte", PA: "Norte", RO: "Norte", RR: "Norte", TO: "Norte",
  AL: "Nordeste", BA: "Nordeste", CE: "Nordeste", MA: "Nordeste", PB: "Nordeste",
  PE: "Nordeste", PI: "Nordeste", RN: "Nordeste", SE: "Nordeste",
  DF: "Centro-Oeste", GO: "Centro-Oeste", MS: "Centro-Oeste", MT: "Centro-Oeste",
  ES: "Sudeste", MG: "Sudeste", RJ: "Sudeste", SP: "Sudeste",
  PR: "Sul", RS: "Sul", SC: "Sul",
};

const interestInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(320),
  whatsapp: z.string().trim().max(40).optional().or(z.literal("")),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .refine((uf) => uf in UF_REGIONS, { message: "Selecione um estado válido." }),
  gender: z.string().trim().min(1).max(40),
  race: z.string().trim().min(1).max(40),
  education: z.string().trim().min(1).max(60),
  techExperience: z.string().trim().min(1).max(40),
  dataExperience: z.string().trim().min(1).max(40),
  codeExperience: z.string().trim().min(1).max(40),
  coursesInterest: z.array(z.string().trim().max(80)).max(10).optional(),
  goals: z.string().trim().max(2000).optional().or(z.literal("")),
  source: z.string().trim().max(120).optional().or(z.literal("")),
  consent: z.boolean().refine((value) => value === true, {
    message: "É preciso aceitar a política de contato para enviar.",
  }),
});

const maturityInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(320),
  company: z.string().trim().min(2).max(200),
  role: z.string().trim().min(2).max(160),
  companySize: z.string().trim().min(1).max(60),
  scores: z.object({
    dados: z.number().int().min(0).max(6),
    tecnologia: z.number().int().min(0).max(6),
    pessoas: z.number().int().min(0).max(6),
    processos: z.number().int().min(0).max(6),
    estrategia: z.number().int().min(0).max(6),
  }),
  level: z.string().trim().min(1).max(40),
  answers: z.array(z.number().int().min(0).max(3)).length(10),
  consent: z.boolean().refine((value) => value === true, {
    message: "É preciso autorizar o contato para receber o diagnóstico.",
  }),
  source: z.string().trim().max(120).optional().or(z.literal("")),
  campaign: z.string().trim().max(120).optional().or(z.literal("")),
});

const mentoriaInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(320),
  whatsapp: z.string().trim().min(8).max(40),
  city: z.string().trim().min(2).max(120),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .refine((uf) => uf in UF_REGIONS, { message: "Selecione um estado válido." }),
  ageRange: z.string().trim().max(40).optional().or(z.literal("")),
  education: z.string().trim().min(1).max(60),
  currentSituation: z.string().trim().min(1).max(80),
  worksWithTech: z.string().trim().min(1).max(40),
  areaInterest: z.string().trim().min(1).max(80),
  mainDifficulty: z.string().trim().min(5).max(2000),
  goal: z.string().trim().min(5).max(2000),
  hoursPerWeek: z.string().trim().min(1).max(40),
  format: z.string().trim().min(1).max(40),
  investmentRange: z.string().trim().min(1).max(60),
  whyNow: z.string().trim().min(5).max(2000),
  consent: z.boolean().refine((value) => value === true, {
    message: "É preciso autorizar o contato para enviar o diagnóstico.",
  }),
  source: z.string().trim().max(120).optional().or(z.literal("")),
  campaign: z.string().trim().max(120).optional().or(z.literal("")),
});

const trajetoriaInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(320),
  whatsapp: z.string().trim().min(8).max(40),
  linkedin: z.string().trim().max(320).optional().or(z.literal("")),
  areaAtual: z.string().trim().min(2).max(120),
  formacao: z.string().trim().min(2).max(160),
  porque: z.string().trim().min(10).max(2000),
  funcaoInteresse: z.string().trim().min(1).max(120),
  jaEstudou: z.string().trim().min(2).max(2000),
  maiorDificuldade: z.string().trim().min(5).max(2000),
  horasSemana: z.string().trim().min(1).max(40),
  expectativa: z.string().trim().min(5).max(2000),
  disponibilidade: z.string().trim().min(1).max(60),
  dispostoProjeto: z.boolean().refine((value) => value === true, {
    message: "A mentoria é prática: é preciso estar disposto(a) a desenvolver um projeto.",
  }),
  porqueAgora: z.string().trim().min(5).max(2000),
  bolsa: z.boolean(),
  bolsaContexto: z.string().trim().max(2000).optional().or(z.literal("")),
  consent: z.boolean().refine((value) => value === true, {
    message: "É preciso autorizar o contato para enviar a candidatura.",
  }),
  source: z.string().trim().max(120).optional().or(z.literal("")),
  campaign: z.string().trim().max(120).optional().or(z.literal("")),
});

const palestraPedidoInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(320),
  whatsapp: z.string().trim().max(40).optional().or(z.literal("")),
  empresa: z.string().trim().min(2).max(200),
  tipo: z.string().trim().min(1).max(60),
  evento: z.string().trim().max(200).optional().or(z.literal("")),
  dataDesejada: z.string().trim().max(60).optional().or(z.literal("")),
  publico: z.string().trim().max(200).optional().or(z.literal("")),
  mensagem: z.string().trim().min(10).max(4000),
  consent: z.boolean().refine((value) => value === true, {
    message: "É preciso autorizar o contato para enviar o pedido.",
  }),
  source: z.string().trim().max(120).optional().or(z.literal("")),
  campaign: z.string().trim().max(120).optional().or(z.literal("")),
});

const visitaInputSchema = z.object({
  path: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .regex(/^\/[^\s]*$/, { message: "path deve ter formato de rota" }),
  visitorId: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{8,36}$/)
    .optional()
    .or(z.literal("")),
  source: z.string().trim().max(120).optional().or(z.literal("")),
  campaign: z.string().trim().max(120).optional().or(z.literal("")),
  referrer: z.string().trim().max(255).optional().or(z.literal("")),
});

const progressInputSchema = z.object({
  moduleId: z.string().trim().min(1).max(64),
  lessonKey: z.string().trim().max(120).optional().or(z.literal("")),
  lessonTitle: z.string().trim().max(255).optional().or(z.literal("")),
  completed: z.boolean().optional(),
  practiceCompleted: z.boolean().optional(),
});

function resolveOrigin(req: {
  protocol?: string;
  headers: Record<string, unknown>;
}) {
  const originHeader = req.headers.origin;
  if (typeof originHeader === "string" && originHeader.length > 0) {
    return originHeader;
  }

  const hostHeader = req.headers.host;
  if (typeof hostHeader === "string" && hostHeader.length > 0) {
    return `${req.protocol ?? "https"}://${hostHeader}`;
  }

  throw new Error("Unable to determine request origin for checkout");
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  leads: router({
    submit: publicProcedure.input(leadInputSchema).mutation(async ({ input }) => {
      const normalized = {
        route: input.route,
        persona: input.persona,
        name: input.name,
        email: input.email,
        phone: input.phone?.trim() || null,
        organization: input.organization?.trim() || null,
        businessArea: input.businessArea?.trim() || null,
        interest: input.interest?.trim() || null,
        message: input.message,
        source: input.source?.trim() || "website",
        campaign: input.campaign?.trim() || null,
        howFound: input.howFound?.trim() || null,
      } as const;

      await createLeadContact(normalized);

      // Notificação é melhor-esforço: sem o serviço configurado, o lead
      // não pode falhar por causa dela (o registro já está salvo acima).
      let notificationSent = false;
      try {
        notificationSent = await notifyOwner({
          title: `Novo lead recebido em ${normalized.route}`,
          content: [
            `Persona: ${normalized.persona}`,
            `Nome: ${normalized.name}`,
            `E-mail: ${normalized.email}`,
            `Telefone: ${normalized.phone ?? "Não informado"}`,
            `Organização: ${normalized.organization ?? "Não informada"}`,
            `Área de negócio: ${normalized.businessArea ?? "Não informada"}`,
            `Interesse: ${normalized.interest ?? "Não informado"}`,
            `Como conheceu: ${normalized.howFound ?? "Não informado"}`,
            `Origem: ${normalized.source}`,
            `Mensagem: ${normalized.message}`,
          ].join("\n"),
        });
      } catch (error) {
        console.warn("[Leads] Owner notification unavailable:", error);
      }

      return {
        success: true,
        notificationSent,
      } as const;
    }),
    list: adminProcedure.query(async () => {
      return listLeadContacts();
    }),
  }),
  academy: router({
    register: publicProcedure.input(studentInputSchema).mutation(async ({ input }) => {
      const normalized = {
        name: input.name,
        email: input.email.toLowerCase(),
        whatsapp: input.whatsapp?.trim() || null,
        role: input.role?.trim() || null,
        organization: input.organization?.trim() || null,
        courseSlug: input.courseSlug?.trim() || null,
        interestWorkshop: input.interestWorkshop ?? false,
        interestTalks: input.interestTalks ?? false,
        interestConsulting: input.interestConsulting ?? false,
        goals: input.goals?.trim() || null,
        consent: input.consent,
        source: "academy",
      } as const;

      await upsertAcademyStudent(normalized);

      // Notificação é melhor-esforço: sem credenciais do serviço (ex.: Railway),
      // o cadastro do aluno não pode falhar por causa dela.
      let notificationSent = false;
      try {
        const interesses = [
          normalized.interestWorkshop ? "Workshop de Dados & IA" : null,
          normalized.interestTalks ? "Palestras" : null,
          normalized.interestConsulting ? "Consultoria/Soluções" : null,
        ].filter(Boolean);
        notificationSent = await notifyOwner({
          title: `Novo aluno na Academy: ${normalized.name}`,
          content: [
            `E-mail: ${normalized.email}`,
            `WhatsApp: ${normalized.whatsapp ?? "Não informado"}`,
            `Cargo/área: ${normalized.role ?? "Não informado"}`,
            `Organização: ${normalized.organization ?? "Não informada"}`,
            `Curso: ${normalized.courseSlug ?? "Não informado"}`,
            `Interesses: ${interesses.length ? interesses.join(", ") : "Nenhum assinalado"}`,
            `Objetivos: ${normalized.goals ?? "Não informados"}`,
          ].join("\n"),
        });
      } catch {
        notificationSent = false;
      }

      return { success: true, notificationSent } as const;
    }),
    students: adminProcedure.query(async () => {
      return listAcademyStudents();
    }),
    interest: publicProcedure.input(interestInputSchema).mutation(async ({ input }) => {
      await createCourseInterest({
        name: input.name,
        email: input.email.toLowerCase(),
        whatsapp: input.whatsapp?.trim() || null,
        state: input.state,
        region: UF_REGIONS[input.state],
        gender: input.gender,
        race: input.race,
        education: input.education,
        techExperience: input.techExperience,
        dataExperience: input.dataExperience,
        codeExperience: input.codeExperience,
        coursesInterest: input.coursesInterest?.length ? input.coursesInterest.join(", ") : null,
        goals: input.goals?.trim() || null,
        consent: input.consent,
        source: input.source?.trim() || "interesse",
      });

      return { success: true } as const;
    }),
    interests: adminProcedure.query(async () => {
      return listCourseInterest();
    }),
    mentoria: publicProcedure.input(mentoriaInputSchema).mutation(async ({ input }) => {
      await createMentoriaDiagnostico({
        name: input.name,
        email: input.email.toLowerCase(),
        whatsapp: input.whatsapp,
        city: input.city,
        state: input.state,
        ageRange: input.ageRange?.trim() || null,
        education: input.education,
        currentSituation: input.currentSituation,
        worksWithTech: input.worksWithTech,
        areaInterest: input.areaInterest,
        mainDifficulty: input.mainDifficulty,
        goal: input.goal,
        hoursPerWeek: input.hoursPerWeek,
        format: input.format,
        investmentRange: input.investmentRange,
        whyNow: input.whyNow,
        consent: input.consent,
        source: input.source?.trim() || null,
        campaign: input.campaign?.trim() || null,
      });

      return { success: true } as const;
    }),
    mentorias: adminProcedure.query(async () => {
      return listMentoriaDiagnostico();
    }),
    palestraPedido: publicProcedure.input(palestraPedidoInputSchema).mutation(async ({ input }) => {
      await createPalestraPedido({
        name: input.name,
        email: input.email.toLowerCase(),
        whatsapp: input.whatsapp?.trim() || null,
        empresa: input.empresa,
        tipo: input.tipo,
        evento: input.evento?.trim() || null,
        dataDesejada: input.dataDesejada?.trim() || null,
        publico: input.publico?.trim() || null,
        mensagem: input.mensagem,
        consent: input.consent,
        source: input.source?.trim() || null,
        campaign: input.campaign?.trim() || null,
      });

      return { success: true } as const;
    }),
    palestraPedidos: adminProcedure.query(async () => {
      return listPalestraPedidos();
    }),
    trajetoria: publicProcedure.input(trajetoriaInputSchema).mutation(async ({ input }) => {
      await createTrajetoriaCandidatura({
        name: input.name,
        email: input.email.toLowerCase(),
        whatsapp: input.whatsapp,
        linkedin: input.linkedin?.trim() || null,
        areaAtual: input.areaAtual,
        formacao: input.formacao,
        porque: input.porque,
        funcaoInteresse: input.funcaoInteresse,
        jaEstudou: input.jaEstudou,
        maiorDificuldade: input.maiorDificuldade,
        horasSemana: input.horasSemana,
        expectativa: input.expectativa,
        disponibilidade: input.disponibilidade,
        dispostoProjeto: input.dispostoProjeto,
        porqueAgora: input.porqueAgora,
        bolsa: input.bolsa,
        bolsaContexto: input.bolsa ? input.bolsaContexto?.trim() || null : null,
        consent: input.consent,
        source: input.source?.trim() || null,
        campaign: input.campaign?.trim() || null,
      });

      return { success: true } as const;
    }),
    trajetorias: adminProcedure.query(async () => {
      return listTrajetoriaCandidatura();
    }),
    visita: publicProcedure.input(visitaInputSchema).mutation(async ({ input }) => {
      await createPageVisit({
        path: input.path,
        visitorId: input.visitorId?.trim() || null,
        source: input.source?.trim() || null,
        campaign: input.campaign?.trim() || null,
        referrer: input.referrer?.trim() || null,
      });

      return { success: true } as const;
    }),
    visitas: adminProcedure.query(async () => {
      return listPageVisits();
    }),
    // Resumo de leads/visitas para o digest diário automatizado da Giselle.
    // Protegido por token de serviço (DIGEST_TOKEN no Railway) — somente leitura.
    digest: publicProcedure
      .input(
        z.object({
          token: z.string().min(1),
          hours: z.number().int().min(1).max(168).optional(),
        })
      )
      .query(async ({ input }) => {
        guardaDeToken(input.token);
        const digest = await getLeadDigest(input.hours ?? 24);
        if (!digest) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        }
        return digest;
      }),
    // Métricas do funil para o painel protegido (/painel) — mesma chave do digest.
    painel: publicProcedure
      .input(
        z.object({
          token: z.string().min(1),
          days: z.number().int().min(1).max(90).optional(),
        })
      )
      .query(async ({ input }) => {
        guardaDeToken(input.token);
        const funil = await getPainelFunil(input.days ?? 14);
        if (!funil) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        }
        return funil;
      }),
    // Atendimento do WhatsApp (agente de IA + Giselle) para /painel/whatsapp — mesma chave.
    whatsappConversas: publicProcedure
      .input(z.object({ token: z.string().min(1) }))
      .query(async ({ input }) => {
        guardaDeToken(input.token);
        const { listarConversas } = await import("./whatsapp/whatsappDb");
        const { estadoDaConfiguracao } = await import("./whatsapp/webhook");
        try {
          return { ...(await listarConversas()), configuracao: estadoDaConfiguracao() };
        } catch (erro) {
          console.error("[WhatsApp] painel:", erro);
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        }
      }),
    whatsappConversa: publicProcedure
      .input(z.object({ token: z.string().min(1), id: z.number().int().positive() }))
      .query(async ({ input }) => {
        guardaDeToken(input.token);
        const { obterConversa } = await import("./whatsapp/whatsappDb");
        const dados = await obterConversa(input.id);
        if (!dados) throw new TRPCError({ code: "NOT_FOUND", message: "Conversa não encontrada" });
        return dados;
      }),
    whatsappAcao: publicProcedure
      .input(
        z.object({
          token: z.string().min(1),
          acao: z.enum(["devolver_ao_agente", "pausar_conversa", "resolver_repasse", "pausar_agente", "religar_agente"]),
          conversaId: z.number().int().positive().optional(),
          horas: z.number().min(1).max(24 * 30).optional(),
        })
      )
      .mutation(async ({ input }) => {
        guardaDeToken(input.token);
        const { repositorioMySql, definirAjuste, resolverRepassesDaConversa } = await import("./whatsapp/whatsappDb");
        if (input.acao === "pausar_agente") await definirAjuste("agente_pausado", "1");
        else if (input.acao === "religar_agente") await definirAjuste("agente_pausado", "0");
        else {
          if (!input.conversaId) throw new TRPCError({ code: "BAD_REQUEST", message: "Falta a conversa" });
          if (input.acao === "devolver_ao_agente") {
            await repositorioMySql.pausar(input.conversaId, null, null);
            await resolverRepassesDaConversa(input.conversaId);
          } else if (input.acao === "resolver_repasse") {
            await resolverRepassesDaConversa(input.conversaId);
          } else {
            const ate = new Date(Date.now() + (input.horas ?? 24) * 3600_000);
            await repositorioMySql.pausar(input.conversaId, ate, "pausado_no_painel");
          }
        }
        return { ok: true } as const;
      }),
    // Testa o agente sem enviar nada pelo WhatsApp (mesma base, regras e conferência).
    whatsappSimular: publicProcedure
      .input(
        z.object({
          token: z.string().min(1),
          mensagens: z
            .array(z.object({ autor: z.enum(["cliente", "agente", "giselle"]), texto: z.string().min(1).max(2500) }))
            .min(1)
            .max(30),
          data: z.string().datetime().optional(),
        })
      )
      .mutation(async ({ input }) => {
        guardaDeToken(input.token);
        const { decidir, clienteClaudePadrao } = await import("./whatsapp/agente");
        const { configAtendimento } = await import("./whatsapp/atendimento");
        const cfg = configAtendimento();
        return decidir(input.mensagens, {
          claude: clienteClaudePadrao(),
          agora: input.data ? new Date(input.data).getTime() : Date.now(),
          modelo: cfg.modelo,
          esforco: cfg.esforco,
        });
      }),
    // Roda os cenários críticos (preço, cupom, certificado, repasse) com o Claude de verdade.
    whatsappAvaliar: publicProcedure.input(z.object({ token: z.string().min(1) })).mutation(async ({ input }) => {
      guardaDeToken(input.token);
      const { clienteClaudePadrao } = await import("./whatsapp/agente");
      const { avaliar } = await import("./whatsapp/avaliacao");
      const { configAtendimento } = await import("./whatsapp/atendimento");
      const claude = clienteClaudePadrao();
      if (!claude) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Falta ANTHROPIC_API_KEY no Railway" });
      const cfg = configAtendimento();
      return avaliar(claude, { modelo: cfg.modelo, esforco: cfg.esforco });
    }),
    // Estudantes da Voomp (inscrições pagas e não finalizadas) para /painel/estudantes — mesma chave.
    estudantes: publicProcedure
      .input(z.object({ token: z.string().min(1) }))
      .query(async ({ input }) => {
        guardaDeToken(input.token);
        const { listarEstudantesVoomp } = await import("./voompDb");
        const dados = await listarEstudantesVoomp();
        if (!dados) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        }
        return dados;
      }),
    // Cartão do estudante (CPF completo, vida acadêmica e avisos) — mesma chave.
    estudante: publicProcedure
      .input(z.object({ token: z.string().min(1), inscricaoId: z.number().int().positive() }))
      .query(async ({ input }) => {
        guardaDeToken(input.token);
        const { obterEstudante } = await import("./voompDb");
        const dados = await obterEstudante(input.inscricaoId);
        if (!dados) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        if (!dados.encontrado) throw new TRPCError({ code: "NOT_FOUND", message: "Estudante não encontrado" });
        return dados;
      }),
    // RA, turma, progresso, conclusão, cancelamento e observações editados no painel.
    atualizarEstudante: publicProcedure
      .input(
        z.object({
          token: z.string().min(1),
          inscricaoId: z.number().int().positive(),
          ra: z.string().max(40).nullable().optional(),
          turma: z.string().max(24).nullable().optional(),
          progressoPct: z.number().int().min(0).max(100).nullable().optional(),
          aprovado: z.boolean().nullable().optional(),
          concluido: z.boolean().optional(),
          cancelado: z.boolean().optional(),
          motivoCancelamento: z.string().max(255).nullable().optional(),
          observacoes: z.string().max(4000).nullable().optional(),
        })
      )
      .mutation(async ({ input }) => {
        guardaDeToken(input.token);
        const { token: _token, inscricaoId, ...edicao } = input;
        const { atualizarAcademico } = await import("./voompDb");
        const r = await atualizarAcademico(inscricaoId, edicao);
        if (!r) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        if (!r.ok) throw new TRPCError({ code: "NOT_FOUND", message: r.erro });
        return r;
      }),
    // Relatório de progresso (Voomp Play, Anhanguera ou planilha própria) — simula antes de gravar.
    importarProgresso: publicProcedure
      .input(
        z.object({
          token: z.string().min(1),
          productId: z.string().min(1).max(32),
          cabecalhos: z.array(z.string().max(200)).min(1).max(80),
          linhas: z.array(z.array(z.string().max(500)).max(80)).max(5000),
          simular: z.boolean(),
        })
      )
      .mutation(async ({ input }) => {
        guardaDeToken(input.token);
        const { importarProgresso } = await import("./voompDb");
        const r = await importarProgresso(input.productId, input.cabecalhos, input.linhas, { simular: input.simular });
        if (!r) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        return r;
      }),
    // CPF completo para a planilha, só quando "incluir CPF completo" é marcado.
    documentosEstudantes: publicProcedure
      .input(z.object({ token: z.string().min(1), ids: z.array(z.number().int().positive()).max(5000) }))
      .mutation(async ({ input }) => {
        guardaDeToken(input.token);
        const { documentosCompletos } = await import("./voompDb");
        const r = await documentosCompletos(input.ids);
        if (!r) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        return r;
      }),
    maturidade: publicProcedure.input(maturityInputSchema).mutation(async ({ input }) => {
      const total =
        input.scores.dados +
        input.scores.tecnologia +
        input.scores.pessoas +
        input.scores.processos +
        input.scores.estrategia;

      await createAiMaturity({
        name: input.name,
        email: input.email.toLowerCase(),
        company: input.company,
        role: input.role,
        companySize: input.companySize,
        scoreDados: input.scores.dados,
        scoreTecnologia: input.scores.tecnologia,
        scorePessoas: input.scores.pessoas,
        scoreProcessos: input.scores.processos,
        scoreEstrategia: input.scores.estrategia,
        totalScore: total,
        level: input.level,
        answers: JSON.stringify(input.answers),
        consent: input.consent,
        source: input.source?.trim() || "website",
        campaign: input.campaign?.trim() || null,
      });

      return { success: true, totalScore: total } as const;
    }),
    maturidades: adminProcedure.query(async () => {
      return listAiMaturity();
    }),
  }),
  // Estudo "Além do Hype": respostas anônimas do teste /alem-do-hype (só de
  // quem escolheu participar) e exportação para a análise, com a chave do painel.
  estudoIa: router({
    registrar: publicProcedure.input(estudoIaInputSchema).mutation(async ({ input }) => {
      return registrarRespostaEstudo(input);
    }),
    exportar: publicProcedure.input(z.object({ token: z.string().min(1) })).query(async ({ input }) => {
      guardaDeToken(input.token);
      const dados = await exportarEstudo();
      if (!dados) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      }
      return dados;
    }),
  }),
  course: router({
    status: publicProcedure.query(async ({ ctx }) => {
      const baseResponse = {
        courseSlug: COURSE_SLUG,
        courseTitle: COURSE_TITLE,
        priceCents: COURSE_PRICE_CENTS,
        freeModuleIds: [...FREE_MODULE_IDS],
        certificateUrl: COURSE_CERTIFICATE_PATH,
      };

      if (!ctx.user) {
        return {
          ...baseResponse,
          authenticated: false,
          hasPaidAccess: false,
          accessStatus: null,
          certificateEligible: false,
          progress: [],
        } as const;
      }

      const [access, progress, lessonProgress] = await Promise.all([
        getCourseAccessForUser(ctx.user.id, COURSE_SLUG),
        listCourseProgress(ctx.user.id, COURSE_SLUG),
        listCourseLessonProgress(ctx.user.id, COURSE_SLUG),
      ]);

      return {
        ...baseResponse,
        authenticated: true,
        hasPaidAccess: access?.status === "active",
        accessStatus: access?.status ?? null,
        certificateEligible: hasCompletedCourseCertificate(lessonProgress),
        progress,
      } as const;
    }),
    createCheckout: protectedProcedure.mutation(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      const origin = resolveOrigin(ctx.req as never);

      const session = await createCourseCheckoutSession({
        origin,
        user: {
          id: ctx.user.id,
          email: user?.email ?? ctx.user.email ?? null,
          name: user?.name ?? ctx.user.name ?? null,
          stripeCustomerId: user?.stripeCustomerId ?? null,
        },
      });

      await upsertCourseCheckout({
        userId: ctx.user.id,
        courseSlug: COURSE_SLUG,
        stripeCheckoutSessionId: session.id,
      });

      return {
        checkoutUrl: session.url,
      } as const;
    }),
    progress: protectedProcedure.input(progressInputSchema).mutation(async ({ ctx, input }) => {
      const access = await getCourseAccessForUser(ctx.user.id, COURSE_SLUG);
      const hasPaidAccess = access?.status === "active";

      if (!isFreeModule(input.moduleId) && !hasPaidAccess) {
        throw new Error("Purchase required to record progress in paid modules");
      }

      const normalizedLessonKey = input.lessonKey?.trim();
      const normalizedLessonTitle = input.lessonTitle?.trim() || null;

      if (normalizedLessonKey) {
        await upsertCourseLessonProgressRecord({
          userId: ctx.user.id,
          courseSlug: COURSE_SLUG,
          moduleId: input.moduleId,
          lessonKey: normalizedLessonKey,
          lessonTitle: normalizedLessonTitle,
          completed: input.completed ?? false,
        });
      }

      const updatedLessonProgress = await listCourseLessonProgress(ctx.user.id, COURSE_SLUG);
      const moduleCompleted = hasCompletedModuleLessons(input.moduleId, updatedLessonProgress);

      await upsertCourseProgressRecord({
        userId: ctx.user.id,
        courseSlug: COURSE_SLUG,
        moduleId: input.moduleId,
        lessonKey: normalizedLessonKey || null,
        lessonTitle: normalizedLessonTitle,
        completed: moduleCompleted,
        practiceCompleted: input.practiceCompleted ?? false,
      });

      return {
        success: true,
        certificateEligible: hasCompletedCourseCertificate(updatedLessonProgress),
        certificateUrl: COURSE_CERTIFICATE_PATH,
      } as const;
    }),
  }),
});

export type AppRouter = typeof appRouter;
