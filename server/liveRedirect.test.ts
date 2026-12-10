import express from "express";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const createPageVisitMock = vi.fn();
vi.mock("./db", () => ({ createPageVisit: createPageVisitMock }));

const { registerLiveRedirect, limparOrigem, destinoDaLive, ehRobo, CANAL_AULAS_LIVE } = await import("./liveRedirect");

async function chamar(caminho: string, userAgent = "Mozilla/5.0 (iPhone) Safari") {
  const app = express();
  registerLiveRedirect(app);
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  try {
    return await fetch(`http://127.0.0.1:${port}${caminho}`, {
      redirect: "manual",
      headers: { "user-agent": userAgent },
    });
  } finally {
    server.close();
  }
}

describe("link curto das lives", () => {
  beforeEach(() => {
    createPageVisitMock.mockReset();
    delete process.env.LIVE_URL;
  });
  afterEach(() => {
    delete process.env.LIVE_URL;
  });

  it("sem LIVE_URL vai para a página /live do canal das aulas", () => {
    expect(destinoDaLive({})).toBe(CANAL_AULAS_LIVE);
  });

  it("usa LIVE_URL só se for do YouTube", () => {
    expect(destinoDaLive({ LIVE_URL: "https://www.youtube.com/watch?v=abc" })).toBe("https://www.youtube.com/watch?v=abc");
    expect(destinoDaLive({ LIVE_URL: "https://youtu.be/abc" })).toBe("https://youtu.be/abc");
    expect(destinoDaLive({ LIVE_URL: "https://malicioso.com/x" })).toBe(CANAL_AULAS_LIVE);
  });

  it("limpa a origem", () => {
    expect(limparOrigem("WhatsApp Grupos")).toBe("whatsapp-grupos");
    expect(limparOrigem("Petrobrás")).toBe("petrobras");
    expect(limparOrigem(undefined)).toBe("direto");
    expect(limparOrigem(["stories", "x"])).toBe("stories");
  });

  it("reconhece pré-visualização de link", () => {
    expect(ehRobo("WhatsApp/2.23.20.0")).toBe(true);
    expect(ehRobo("facebookexternalhit/1.1")).toBe(true);
    expect(ehRobo(undefined)).toBe(true);
    expect(ehRobo("Mozilla/5.0 (Linux; Android 14) Chrome/120")).toBe(false);
  });

  it("redireciona e conta o clique pela origem", async () => {
    process.env.LIVE_URL = "https://www.youtube.com/watch?v=GRx2HW9EeEc";
    const res = await chamar("/live?src=whatsapp&c=live-0912");
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://www.youtube.com/watch?v=GRx2HW9EeEc");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(createPageVisitMock).toHaveBeenCalledTimes(1);
    expect(createPageVisitMock.mock.calls[0][0]).toMatchObject({
      path: "/e/live-whatsapp",
      source: "whatsapp",
      campaign: "live-0912",
    });
    expect(createPageVisitMock.mock.calls[0][0].visitorId).toHaveLength(36);
  });

  it("aceita a origem no caminho (/live/stories)", async () => {
    const res = await chamar("/live/stories");
    expect(res.status).toBe(302);
    expect(createPageVisitMock.mock.calls[0][0]).toMatchObject({ path: "/e/live-stories", source: "stories" });
  });

  it("pré-visualização do WhatsApp redireciona mas não conta", async () => {
    const res = await chamar("/live?src=whatsapp", "WhatsApp/2.23.20.0 A");
    expect(res.status).toBe(302);
    expect(createPageVisitMock).not.toHaveBeenCalled();
  });
});
