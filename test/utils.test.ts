import { describe, it, expect } from "vitest";
import { cn } from "@/lib/utils";
import { mockIssues, notifications } from "@/data/mockData";
import en from "@/locales/en.json";
import hi from "@/locales/hi.json";
import kn from "@/locales/kn.json";

describe("cn utility", () => {
  it("merges class names and resolves Tailwind conflicts", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("ignores falsy conditional values", () => {
    const showHidden = false;
    expect(cn("base", showHidden && "hidden", undefined, null, "active")).toBe(
      "base active"
    );
  });
});

describe("mockData integrity", () => {
  it("contains valid mock civic issues with coordinates and statuses", () => {
    expect(mockIssues.length).toBeGreaterThan(0);
    for (const issue of mockIssues) {
      expect(issue.id).toMatch(/^CIV-\d+/);
      expect(typeof issue.lat).toBe("number");
      expect(typeof issue.lng).toBe("number");
      expect(["Reported", "Assigned", "In Progress", "Resolved"]).toContain(issue.status);
    }
  });

  it("contains structured notification items", () => {
    expect(notifications.length).toBeGreaterThan(0);
    for (const item of notifications) {
      expect(typeof item.id).toBe("number");
      expect(typeof item.message).toBe("string");
      expect(typeof item.read).toBe("boolean");
    }
  });
});

describe("i18n locale completeness", () => {
  it("keeps top-level translation sections consistent across en, hi, and kn", () => {
    const enKeys = Object.keys(en).sort();
    expect(Object.keys(hi).sort()).toEqual(enKeys);
    expect(Object.keys(kn).sort()).toEqual(enKeys);
  });
});
