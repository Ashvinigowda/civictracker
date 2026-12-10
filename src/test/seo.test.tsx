import { describe, it, expect, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { SEO } from "@/components/SEO";

describe("SEO component", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
    document.title = "";
  });

  it("sets title, description, canonical, robots, Open Graph, and Twitter tags using dashboard.png", () => {
    render(
      <SEO
        title="Report a Civic Issue | CivicTrack AI"
        description="Submit a civic complaint with photo upload and AI detection."
        path="/report"
      />
    );

    expect(document.title).toBe("Report a Civic Issue | CivicTrack AI");
    expect(
      document.head.querySelector('meta[name="description"]')?.getAttribute("content")
    ).toBe("Submit a civic complaint with photo upload and AI detection.");
    expect(
      document.head.querySelector('meta[name="robots"]')?.getAttribute("content")
    ).toBe("index, follow");
    expect(
      document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")
    ).toMatch(/\/report$/);
    expect(
      document.head.querySelector('meta[property="og:title"]')?.getAttribute("content")
    ).toBe("Report a Civic Issue | CivicTrack AI");
    expect(
      document.head.querySelector('meta[property="og:image"]')?.getAttribute("content")
    ).toMatch(/\/dashboard\.png$/);
    expect(
      document.head.querySelector('meta[name="twitter:image"]')?.getAttribute("content")
    ).toMatch(/\/dashboard\.png$/);
  });

  it("updates existing meta tags in place without creating duplicates", () => {
    const { rerender } = render(
      <SEO title="Home | CivicTrack AI" description="Home description" path="/" />
    );

    rerender(
      <SEO
        title="Admin Dashboard | CivicTrack AI"
        description="Admin description"
        path="/admin"
        robots="noindex, nofollow"
      />
    );

    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(
      document.head.querySelector('meta[name="description"]')?.getAttribute("content")
    ).toBe("Admin description");
    expect(
      document.head.querySelector('meta[name="robots"]')?.getAttribute("content")
    ).toBe("noindex, nofollow");
  });
});
