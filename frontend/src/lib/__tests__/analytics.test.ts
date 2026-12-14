import { actionEventFor, sanitizePath } from "../analytics";

describe("sanitizePath", () => {
  it("troca ids por :id e remove query/hash (tokens de e-mail nunca saem)", () => {
    expect(sanitizePath("/metas/3f2a9c1e-1b2c-4d5e-8f90-123456789abc?aba=1")).toBe("/metas/:id");
    expect(sanitizePath("/redefinir-senha?token=segredo")).toBe("/redefinir-senha");
    expect(sanitizePath("/cartoes/7f1c2d3e-0000-4000-8000-000000000000/faturas/2026-10#x")).toBe(
      "/cartoes/:id/faturas/:id",
    );
    expect(sanitizePath("/")).toBe("/");
    expect(sanitizePath("/painel/")).toBe("/painel");
  });
});

describe("actionEventFor", () => {
  const id = "3f2a9c1e-1b2c-4d5e-8f90-123456789abc";

  it("usa eventos recomendados do GA4 quando existem", () => {
    expect(actionEventFor("POST", "/auth/login")).toEqual({
      event: "login",
      params: { method: "password", route: "/auth/login" },
    });
    expect(actionEventFor("POST", "/billing/checkout/pix")?.params).toMatchObject({ payment_type: "pix" });
    expect(actionEventFor("POST", "/users/me/onboarding")?.event).toBe("tutorial_complete");
  });

  it("nomeia os passos do funil: importação e checkout de cartão", () => {
    expect(actionEventFor("POST", "/imports")?.event).toBe("import_complete");
    expect(actionEventFor("POST", "/imports/preview")?.event).toBe("import_preview");
    expect(actionEventFor("POST", "/billing/checkout/card")?.params).toMatchObject({ payment_type: "card" });
    expect(actionEventFor("POST", "/billing/checkout/subscription")?.params).toMatchObject({
      payment_type: "card_recurring",
    });
  });

  it("deriva o nome do método e da rota, sem ids", () => {
    expect(actionEventFor("POST", "/transactions")?.event).toBe("transactions_create");
    expect(actionEventFor("PATCH", `/transactions/${id}?scope=single`)).toEqual({
      event: "transactions_update",
      params: { route: "/transactions/:id" },
    });
    expect(actionEventFor("POST", `/accounts/${id}/archive`)?.event).toBe("accounts_archive");
    expect(actionEventFor("POST", `/goals/${id}/contributions`)?.event).toBe("goals_contributions_create");
    expect(actionEventFor("DELETE", `/goals/${id}/contributions/${id}`)?.event).toBe("goals_contributions_delete");
    expect(actionEventFor("POST", `/cards/${id}/invoices/2026-10/pay`)?.event).toBe("cards_invoices_pay");
  });

  it("ignora leituras e chamadas que não são passos do usuário", () => {
    expect(actionEventFor("GET", "/dashboard")).toBeNull();
    expect(actionEventFor("POST", `/notifications/${id}/read`)).toBeNull();
  });
});

describe("envio com consentimento", () => {
  // GA_MEASUREMENT_ID é lido no import: cada teste carrega o módulo de novo com o id definido.
  async function load() {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TESTE");
    vi.resetModules();
    return import("../analytics");
  }

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    delete window.gtag;
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.gtag;
  });

  it("guarda eventos até o gtag existir e envia na ordem depois do aceite", async () => {
    const analytics = await load();
    analytics.track("section_view", { section: "hero" });
    analytics.track("cta_click", { cta_location: "hero" });

    const gtag = vi.fn();
    window.gtag = gtag;
    analytics.saveConsent("granted");
    analytics.flushPendingEvents();

    expect(gtag.mock.calls).toEqual([
      ["event", "section_view", { section: "hero" }],
      ["event", "cta_click", { cta_location: "hero" }],
    ]);
    analytics.flushPendingEvents();
    expect(gtag).toHaveBeenCalledTimes(2);
  });

  it("descarta a fila quando a pessoa recusa e não guarda mais nada", async () => {
    const analytics = await load();
    analytics.track("section_view", { section: "hero" });
    analytics.saveConsent("denied");
    analytics.track("section_view", { section: "planos" });

    const gtag = vi.fn();
    window.gtag = gtag;
    analytics.flushPendingEvents();
    expect(gtag).not.toHaveBeenCalled();
  });

  it("atribui o sign_up ao CTA clicado na landing, uma vez só", async () => {
    const analytics = await load();
    const gtag = vi.fn();
    window.gtag = gtag;

    analytics.rememberSignupCta("planos");
    analytics.trackApiAction("POST", "/auth/register");
    analytics.trackApiAction("POST", "/auth/register");

    expect(gtag.mock.calls.map((c) => c[2])).toEqual([
      { method: "password", route: "/auth/register", cta_location: "planos" },
      { method: "password", route: "/auth/register", cta_location: "direto" },
    ]);
  });

  it("sign_up do Google usa o mesmo CTA guardado", async () => {
    const analytics = await load();
    const gtag = vi.fn();
    window.gtag = gtag;

    analytics.rememberSignupCta("hero");
    analytics.trackGoogleSignUp();
    expect(gtag).toHaveBeenCalledWith("event", "sign_up", { method: "google", cta_location: "hero" });
  });

  it("sign_up_start sai uma vez por aba, com o CTA de origem sem consumi-lo", async () => {
    const analytics = await load();
    const gtag = vi.fn();
    window.gtag = gtag;

    analytics.rememberSignupCta("hero");
    analytics.trackSignUpStart("password");
    analytics.trackSignUpStart("google");
    analytics.trackApiAction("POST", "/auth/register");

    expect(gtag.mock.calls).toEqual([
      ["event", "sign_up_start", { method: "password", cta_location: "hero" }],
      ["event", "sign_up", { method: "password", route: "/auth/register", cta_location: "hero" }],
    ]);
  });

  it("purchase sai uma vez por período pago", async () => {
    const analytics = await load();
    const gtag = vi.fn();
    window.gtag = gtag;

    analytics.trackPurchaseOnce("2027-01-14T00:00:00.000Z", 25);
    analytics.trackPurchaseOnce("2027-01-14T00:00:00.000Z", 25);
    analytics.trackPurchaseOnce("2027-02-14T00:00:00.000Z", 25);

    expect(gtag.mock.calls.map((c) => c[2].transaction_id)).toEqual([
      "2027-01-14T00:00:00.000Z",
      "2027-02-14T00:00:00.000Z",
    ]);
    expect(gtag).toHaveBeenCalledWith("event", "purchase", {
      currency: "BRL",
      value: 25,
      transaction_id: "2027-01-14T00:00:00.000Z",
      plan: "monthly",
    });
  });

  it("purchase do Anual leva o plano e o valor de 12 meses", async () => {
    const analytics = await load();
    const gtag = vi.fn();
    window.gtag = gtag;

    analytics.trackPurchaseOnce("2027-12-14T00:00:00.000Z", 175, "annual");

    expect(gtag).toHaveBeenCalledWith("event", "purchase", {
      currency: "BRL",
      value: 175,
      transaction_id: "2027-12-14T00:00:00.000Z",
      plan: "annual",
    });
  });

  it("begin_checkout leva o plano do corpo, e nenhum outro dado do corpo", async () => {
    const analytics = await load();
    const gtag = vi.fn();
    window.gtag = gtag;

    analytics.trackApiAction("POST", "/billing/checkout/pix", { plan: "ANNUAL" });
    analytics.trackApiAction("POST", "/billing/checkout/boleto", { taxId: "39053344705", plan: "MONTHLY" });
    analytics.trackApiAction("POST", "/billing/checkout/card");

    const checkouts = gtag.mock.calls.filter((c) => c[1] === "begin_checkout").map((c) => c[2]);
    expect(checkouts).toEqual([
      { payment_type: "pix", route: "/billing/checkout/pix", plan: "annual" },
      { payment_type: "boleto", route: "/billing/checkout/boleto", plan: "monthly" },
      { payment_type: "card", route: "/billing/checkout/card", plan: "monthly" },
    ]);
  });
});
