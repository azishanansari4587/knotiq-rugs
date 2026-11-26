import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { buildCspPolicy } from "../lib/csp";

describe("Content Security Policy (CSP) Policy Builder", () => {
  test("generates all mandatory directives without syntax errors", () => {
    const { policy, directives } = buildCspPolicy();
    assert.ok(policy.length > 0);
    assert.ok(directives["default-src"].includes("'self'"));
    assert.ok(directives["object-src"].includes("'none'"));
    assert.ok(directives["base-uri"].includes("'self'"));
  });

  test("allows Web Workers and Child Frames via worker-src & child-src (blob: + 'self')", () => {
    const { directives, policy } = buildCspPolicy();
    // worker-src
    assert.ok(Array.isArray(directives["worker-src"]), "worker-src must be defined");
    assert.ok(directives["worker-src"].includes("'self'"));
    assert.ok(directives["worker-src"].includes("blob:"));
    assert.match(policy, /worker-src [^;]*'self'[^;]*blob:/);

    // child-src
    assert.ok(Array.isArray(directives["child-src"]), "child-src must be defined");
    assert.ok(directives["child-src"].includes("'self'"));
    assert.ok(directives["child-src"].includes("blob:"));
    assert.match(policy, /child-src [^;]*'self'[^;]*blob:/);
  });

  test("allows WebSockets (wss:) for real-time analytics like Metricool", () => {
    const { directives } = buildCspPolicy();
    const connectSrc = directives["connect-src"];
    assert.ok(connectSrc.includes("wss://tracker.metricool.com"));
    assert.ok(connectSrc.includes("wss://*.metricool.com"));
    assert.ok(connectSrc.includes("https://tracker.metricool.com"));
    assert.ok(connectSrc.includes("https://*.metricool.com"));
  });

  test("allows Microsoft Clarity & Bing Ads telemetry endpoints", () => {
    const { directives } = buildCspPolicy();
    const connectSrc = directives["connect-src"];
    const imgSrc = directives["img-src"];
    const scriptSrc = directives["script-src"];

    assert.ok(connectSrc.includes("https://*.clarity.ms"));
    assert.ok(connectSrc.includes("https://c.bing.com"));
    assert.ok(connectSrc.includes("https://*.bing.com"));
    assert.ok(connectSrc.includes("https://bat.bing.com"));

    assert.ok(imgSrc.includes("https://bat.bing.com"));
    assert.ok(imgSrc.includes("https://*.bing.com"));

    assert.ok(scriptSrc.includes("https://bat.bing.com"));
  });

  test("allows Google Ads / DoubleClick auxiliary telemetry endpoints", () => {
    const { directives } = buildCspPolicy();
    const connectSrc = directives["connect-src"];
    const scriptSrc = directives["script-src"];
    const imgSrc = directives["img-src"];

    assert.ok(connectSrc.includes("https://pagead2.googlesyndication.com"));
    assert.ok(connectSrc.includes("https://adservice.google.com"));
    assert.ok(connectSrc.includes("https://googleads.g.doubleclick.net"));

    assert.ok(scriptSrc.includes("https://pagead2.googlesyndication.com"));
    assert.ok(scriptSrc.includes("https://adservice.google.com"));

    assert.ok(imgSrc.includes("https://pagead2.googlesyndication.com"));
  });

  test("allows payment gateways in frame-src and form-action", () => {
    const { directives } = buildCspPolicy();
    const formAction = directives["form-action"];
    const frameSrc = directives["frame-src"];

    assert.ok(formAction.includes("'self'"));
    assert.ok(formAction.includes("https://checkout.stripe.com"));
    assert.ok(formAction.includes("https://api.razorpay.com"));

    assert.ok(frameSrc.includes("https://checkout.stripe.com"));
    assert.ok(frameSrc.includes("https://checkout.razorpay.com"));
  });

  test("injects cryptographic nonce and strict-dynamic when nonce is provided", () => {
    const testNonce = "dGVzdC1ub25jZS0xMjM0NQ==";
    const { directives, policy } = buildCspPolicy(testNonce);

    assert.ok(directives["script-src"].includes(`'nonce-${testNonce}'`));
    assert.ok(directives["script-src"].includes("'strict-dynamic'"));
    assert.match(policy, new RegExp(`'nonce-${testNonce}'`));
    assert.match(policy, /'strict-dynamic'/);
  });
});
