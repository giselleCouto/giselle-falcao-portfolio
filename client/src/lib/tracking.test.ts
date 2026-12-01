// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { getAttribution, readTrackingParams } from "./tracking";

describe("readTrackingParams", () => {
  beforeEach(() => sessionStorage.clear());

  it("guarda o anúncio (utm_content) e não o número da campanha do Meta", () => {
    window.history.pushState({}, "", "/mba/instagram?utm_content=OFM&utm_source=fb&utm_campaign=120253205206740071");
    expect(readTrackingParams()).toEqual({ srcParam: "fb", cParam: "OFM" });
  });

  it("?c= continua valendo antes das UTMs", () => {
    window.history.pushState({}, "", "/fluente/instagram?c=FC1&utm_content=FC1x&utm_campaign=123");
    expect(readTrackingParams().cParam).toBe("FC1");
  });

  it("sem c= nem utm_content, usa utm_campaign", () => {
    window.history.pushState({}, "", "/nivel/instagram?utm_source=ig&utm_campaign=lancamento");
    expect(readTrackingParams()).toEqual({ srcParam: "ig", cParam: "lancamento" });
  });

  it("o lead herda o anúncio pela atribuição", () => {
    window.history.pushState({}, "", "/nivel/instagram?utm_content=NC1&utm_campaign=120253205206740071");
    expect(getAttribution().campaign).toBe("NC1");
  });
});
