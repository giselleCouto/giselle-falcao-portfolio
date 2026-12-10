import { createHash } from "node:crypto";
import type { Express, Request } from "express";
import { createPageVisit } from "./db";

/**
 * Link curto das lives: coutofalcao.com/live/whatsapp (ou giselle.coutofalcao.com/live?src=whatsapp).
 * O coutofalcao.com (Squarespace) repassa o caminho mas descarta o ?src=, por isso a origem também vale no caminho.
 *
 * Conta o clique (page_visits, caminho /e/live-<src>, que o digest já soma em
 * "eventos") e manda a pessoa para a transmissão. O destino é LIVE_URL (Railway);
 * sem ela, vai para a página /live do canal das aulas, que o YouTube aponta
 * para a transmissão que estiver no ar. Se a live mudar de link na hora, troca
 * só a LIVE_URL e as mensagens já enviadas continuam valendo.
 */
export const CANAL_AULAS_LIVE = "https://www.youtube.com/channel/UCxE1t5YyeNtGhxtP9rFmt-g/live";

// Pré-visualizações de link (WhatsApp, Instagram, LinkedIn...) abrem o endereço
// sem ninguém ter clicado: redirecionam, mas não contam.
const ROBO = /bot|crawl|spider|preview|whatsapp|facebookexternalhit|facebot|meta-externalagent|slack|telegram|discord|linkedin|twitter|skype|embedly|curl|wget|python|headless/i;

export function ehRobo(userAgent: string | undefined): boolean {
  return !userAgent || ROBO.test(userAgent);
}

/** Só letras, números e hífen, no máximo 40 caracteres; vazio vira "direto". */
export function limparOrigem(valor: unknown): string {
  const texto = typeof valor === "string" ? valor : Array.isArray(valor) ? String(valor[0] ?? "") : "";
  const limpo = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return limpo || "direto";
}

export function destinoDaLive(env: NodeJS.ProcessEnv = process.env): string {
  const url = (env.LIVE_URL ?? "").trim();
  return /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(url) ? url : CANAL_AULAS_LIVE;
}

/** Identificador anônimo que muda todo dia (como o visitorId do navegador): conta pessoas, não segue ninguém. */
function visitanteDoDia(req: Request): string {
  const dia = new Date().toISOString().slice(0, 10);
  return createHash("sha256")
    // Atrás do proxy do Railway, o IP de quem clicou vem no x-forwarded-for.
    .update(`${dia}|${(req.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.ip || ""}|${req.get("user-agent") ?? ""}|${process.env.JWT_SECRET ?? ""}`)
    .digest("hex")
    .slice(0, 36);
}

export function registerLiveRedirect(app: Express) {
  app.get(["/live", "/live/", "/live/:src"], (req, res) => {
    const destino = destinoDaLive();
    res.set("Cache-Control", "no-store");
    res.redirect(302, destino);

    if (ehRobo(req.get("user-agent"))) return;
    const origem = limparOrigem(req.params.src ?? req.query.src);
    void createPageVisit({
      path: `/e/live-${origem}`,
      visitorId: visitanteDoDia(req),
      source: origem,
      campaign: limparOrigem(req.query.c) === "direto" ? null : limparOrigem(req.query.c),
      referrer: (req.get("referer") ?? "").slice(0, 255) || null,
    });
  });
}
