import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("server-only", () => ({}));

import { POST as checkAccessPost } from "../../app/api/auth/check-access/route";
import spellsPt from "../../data/spells_pt.json";
import { spellMatchesClass } from "../../utils/dndMath";

describe("Fase 2 & 3 - Seguranca Beta, Grimorio Otimizado e Campanhas", () => {
  const originalAllowed = process.env.ALLOWED_EMAILS;
  const originalPublicAllowed = process.env.NEXT_PUBLIC_ALLOWED_EMAILS;

  beforeEach(() => {
    delete process.env.ALLOWED_EMAILS;
    delete process.env.NEXT_PUBLIC_ALLOWED_EMAILS;
  });

  afterEach(() => {
    if (originalAllowed !== undefined) process.env.ALLOWED_EMAILS = originalAllowed;
    else delete process.env.ALLOWED_EMAILS;

    if (originalPublicAllowed !== undefined) process.env.NEXT_PUBLIC_ALLOWED_EMAILS = originalPublicAllowed;
    else delete process.env.NEXT_PUBLIC_ALLOWED_EMAILS;
  });

  describe("Endpoint server-side /api/auth/check-access", () => {
    it("permite qualquer e-mail valido quando ALLOWED_EMAILS nao esta configurado", async () => {
      const req = new Request("http://localhost:3001/api/auth/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
        body: JSON.stringify({ email: "aventureiro@codexd20.com" }),
      });
      const res = await checkAccessPost(req);
      const json = await res.json();
      expect(res.status).toBe(200);
      expect(json.allowed).toBe(true);
    });

    it("bloqueia e-mail fora da lista ALLOWED_EMAILS privada e aprova e-mail convidado", async () => {
      process.env.ALLOWED_EMAILS = "mestre@codexd20.com, Jogador@Mesa.com ";

      const blockedReq = new Request("http://localhost:3001/api/auth/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
        body: JSON.stringify({ email: "intruso@mesa.com" }),
      });
      const blockedRes = await checkAccessPost(blockedReq);
      expect(blockedRes.status).toBe(403);
      expect((await blockedRes.json()).allowed).toBe(false);

      const allowedReq = new Request("http://localhost:3001/api/auth/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.3" },
        body: JSON.stringify({ email: "jogador@mesa.com" }),
      });
      const allowedRes = await checkAccessPost(allowedReq);
      expect(allowedRes.status).toBe(200);
      expect((await allowedRes.json()).allowed).toBe(true);
    });

    it("rejeita payload sem e-mail valido com status 400", async () => {
      const badReq = new Request("http://localhost:3001/api/auth/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.4" },
        body: JSON.stringify({ email: "invalido-sem-arroba" }),
      });
      const res = await checkAccessPost(badReq);
      expect(res.status).toBe(400);
      expect((await res.json()).allowed).toBe(false);
    });
  });

  describe("Grimorio otimizado (spells_pt.json autonomo)", () => {
    it("expoe todas as 322 magias traduzidas com id e componentes V/S/M populados", () => {
      expect(spellsPt.length).toBeGreaterThanOrEqual(322);
      for (const spell of spellsPt) {
        expect(typeof spell.id).toBe("string");
        expect(spell.id.length).toBeGreaterThan(0);
        expect(typeof spell.components).toBe("string");
        expect(spell.components.length).toBeGreaterThan(0);
      }
    });

    it("reconhece magias da lista de Artifice via spellMatchesClass", () => {
      const artificerSpells = spellsPt.filter((s) => spellMatchesClass(s, "Artífice"));
      expect(artificerSpells.length).toBeGreaterThan(20);
      const cureWounds = spellsPt.find((s) => s.id === "cure-wounds");
      expect(cureWounds).toBeDefined();
      expect(spellMatchesClass(cureWounds!, "Artífice")).toBe(true);
    });
  });
});
