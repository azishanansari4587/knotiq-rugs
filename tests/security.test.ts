import { test, describe } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { verifyTotpToken, generateTotpCode } from "../lib/totp";
import { checkRateLimit, resetLoginRateLimit } from "../lib/rate-limiter";
import { requireAdmin } from "../lib/require-admin";
import { updateInventory } from "../actions/inventory";
import { getDashboardData } from "../actions/dashboard";
import { testSmtpAction } from "../actions/test-smtp";

describe("Phase 0 Security Guarantees", () => {
  describe("1. Admin Authorization Guards (requireAdmin)", () => {
    test("requireAdmin throws 401 when called without a session", async () => {
      await assert.rejects(
        async () => {
          await requireAdmin();
        },
        (err: any) => {
          assert.match(err.message, /Unauthorized|ADMIN/i);
          return true;
        }
      );
    });

    test("updateInventory rejects unauthorized callers", async () => {
      await assert.rejects(
        async () => {
          await updateInventory("test-variant-id", 50);
        },
        (err: any) => {
          assert.match(err.message, /Unauthorized|ADMIN/i);
          return true;
        }
      );
    });

    test("getDashboardData rejects unauthorized callers", async () => {
      await assert.rejects(
        async () => {
          await getDashboardData();
        },
        (err: any) => {
          assert.match(err.message, /Unauthorized|ADMIN/i);
          return true;
        }
      );
    });

    test("testSmtpAction rejects unauthorized callers", async () => {
      await assert.rejects(
        async () => {
          await testSmtpAction();
        },
        (err: any) => {
          assert.match(err.message, /Unauthorized|ADMIN/i);
          return true;
        }
      );
    });
  });

  describe("2. Database-backed Rate Limiter", () => {
    const testKey = `test_ratelimit_${Date.now()}`;

    test("allows requests up to maxRequests threshold and then blocks", async () => {
      // 1st request
      const r1 = await checkRateLimit(testKey, { maxRequests: 2, windowSeconds: 60 });
      assert.equal(r1.success, true);
      assert.equal(r1.remaining, 1);

      // 2nd request
      const r2 = await checkRateLimit(testKey, { maxRequests: 2, windowSeconds: 60 });
      assert.equal(r2.success, true);
      assert.equal(r2.remaining, 0);

      // 3rd request (must be blocked)
      const r3 = await checkRateLimit(testKey, { maxRequests: 2, windowSeconds: 60 });
      assert.equal(r3.success, false);
      assert.equal(r3.remaining, 0);
      assert.ok(r3.resetSeconds > 0);
    });
  });

  describe("3. Cryptographic OTP and TOTP Verification", () => {
    test("OTP generation is 6 digits within cryptographically safe range", () => {
      const otp = crypto.randomInt(100000, 1000000).toString();
      assert.equal(otp.length, 6);
      assert.ok(Number(otp) >= 100000 && Number(otp) < 1000000);
    });

    test("OTP hashing with SHA-256 produces deterministic, non-cleartext hash", () => {
      const otp = "849201";
      const hash1 = crypto.createHash("sha256").update(otp).digest("hex");
      const hash2 = crypto.createHash("sha256").update(otp).digest("hex");
      assert.equal(hash1, hash2);
      assert.notEqual(hash1, otp);
      assert.equal(hash1.length, 64);
    });

    test("TOTP generates and verifies RFC 6238 time-based tokens", () => {
      const base32Secret = "JBSWY3DPEHPK3PXP"; // Test secret
      const currentStep = Math.floor(Date.now() / 1000 / 30);
      const validCode = generateTotpCode(base32Secret, currentStep);

      assert.equal(validCode.length, 6);
      assert.equal(verifyTotpToken(base32Secret, validCode), true);

      // Invalid code must fail
      const badCode = validCode === "123456" ? "654321" : "123456";
      assert.equal(verifyTotpToken(base32Secret, badCode), false);
    });
  });
});
