import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { materialDoLink, materiaisEpisodio, validarKit } from "./fluenteData";

describe("material dos episódios", () => {
  it("acha o material do Ep. 4 pelo ?c= da descrição do YouTube", () => {
    expect(materialDoLink("ep04")?.ep).toBe("Ep. 4");
    expect(materialDoLink("EP04")?.ep).toBe("Ep. 4");
    expect(materialDoLink("ep04-fixado")?.ep).toBe("Ep. 4");
  });

  it("não inventa material para outro c=", () => {
    expect(materialDoLink(null)).toBeUndefined();
    expect(materialDoLink("ep040")).toBeUndefined();
    expect(materialDoLink("pos-download")).toBeUndefined();
  });

  it("todo arquivo listado existe em client/public", () => {
    for (const m of materiaisEpisodio) {
      for (const a of m.arquivos) {
        expect(existsSync(resolve(__dirname, "../../public", `.${a.href}`)), a.href).toBe(true);
      }
    }
  });
});

describe("validarKit", () => {
  it("aceita nome e e-mail preenchidos", () => {
    expect(validarKit({ nome: "Ana", email: "ana@exemplo.com" })).toEqual({});
  });

  it("aponta cada campo que falta, com o texto que aparece na tela", () => {
    const erros = validarKit({ nome: " ", email: "" });
    expect(Object.keys(erros)).toEqual(["nome", "email"]);
    expect(erros.nome).toBe("Escreva o seu nome.");
  });

  it("recusa e-mail sem @ ou sem o final", () => {
    expect(validarKit({ nome: "Ana", email: "ana.exemplo.com" }).email).toBeTruthy();
    expect(validarKit({ nome: "Ana", email: "ana@exemplo" }).email).toBeTruthy();
  });

  it("ignora espaços antes e depois do e-mail", () => {
    expect(validarKit({ nome: "Ana", email: "  ana@exemplo.com.br " })).toEqual({});
  });
});
