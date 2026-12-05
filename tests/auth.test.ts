import { describe, expect, it } from "vitest";
import { ghanaPhone } from "@/lib/schemas";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { createToken, verifyToken } from "@/server/auth/token";

describe("session tokens", () => {
  it("round-trips a valid token", () => {
    const t = createToken({ uid: "u1", role: "admin", name: "A" });
    expect(verifyToken(t)).toMatchObject({ uid: "u1", role: "admin" });
  });

  it("rejects tampered payloads (e.g. role escalation)", () => {
    const t = createToken({ uid: "u1", role: "customer", name: "A" });
    const [body, mac] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(body, "base64url").toString()), role: "admin" })).toString("base64url");
    expect(verifyToken(`${forged}.${mac}`)).toBeNull();
  });

  it("rejects expired tokens", () => {
    expect(verifyToken(createToken({ uid: "u1", role: "admin", name: "A" }, -10))).toBeNull();
  });
});

describe("passwords", () => {
  it("verifies the right password only", async () => {
    const h = await hashPassword("s3cret-pass");
    expect(await verifyPassword("s3cret-pass", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
  });
});

describe("ghanaPhone", () => {
  it("accepts local and international formats", () => {
    expect(ghanaPhone.parse("024 123 4567")).toBe("0241234567");
    expect(ghanaPhone.parse("+233 24 123 4567")).toBe("+233241234567");
    expect(() => ghanaPhone.parse("12345")).toThrow();
  });
});
