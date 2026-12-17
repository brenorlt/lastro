import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { funnelSource, trackFunnel } from "../funnel";

function setReferrer(value: string) {
  Object.defineProperty(document, "referrer", { value, configurable: true });
}

describe("funil anônimo", () => {
  const fetchMock = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));

  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState(null, "", "/");
    setReferrer("");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockClear();
  });

  afterEach(() => vi.unstubAllGlobals());

  it("usa o utm_source e lembra a origem na aba", () => {
    window.history.replaceState(null, "", "/?utm_source=Instagram");
    expect(funnelSource()).toBe("instagram");
    window.history.replaceState(null, "", "/cadastro");
    expect(funnelSource()).toBe("instagram");
  });

  it("cai no host de quem indicou e ignora o próprio site", () => {
    setReferrer("https://t.co/abc");
    expect(funnelSource()).toBe("t.co");

    window.sessionStorage.clear();
    setReferrer(`${window.location.origin}/precos`);
    expect(funnelSource()).toBe("direto");
  });

  it("envia só nome e origem, uma vez por aba", () => {
    trackFunnel("LANDING_VIEW");
    trackFunnel("LANDING_VIEW");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/funnel/events");
    expect(JSON.parse(init.body as string)).toEqual({ name: "LANDING_VIEW", source: "direto" });
    expect(init.credentials).toBe("omit");

    trackFunnel("SIGNUP_VIEW");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
