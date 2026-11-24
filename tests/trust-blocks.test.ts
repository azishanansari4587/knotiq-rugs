import test, { describe } from "node:test";
import assert from "node:assert/strict";
import CertificationsBadges from "../components/trust/CertificationsBadges";
import PastProjects from "../components/trust/PastProjects";
import ReviewsSection from "../components/trust/ReviewsSection";
import { siteConfig } from "../lib/siteConfig";

describe("D4: Trust Blocks — Strict Zero-Placeholder Defense", () => {
  test("siteConfig trust data arrays are strictly empty until confirmed by owner", () => {
    assert.equal(siteConfig.certifications.length, 0);
    assert.equal(siteConfig.pastProjects.length, 0);
    assert.equal(siteConfig.reviews.length, 0);
  });

  test("CertificationsBadges returns null when siteConfig.certifications is empty", () => {
    assert.equal(CertificationsBadges(), null);
  });

  test("PastProjects returns null when siteConfig.pastProjects is empty", () => {
    assert.equal(PastProjects(), null);
  });

  test("ReviewsSection returns null when siteConfig.reviews is empty", () => {
    assert.equal(ReviewsSection(), null);
  });
});
