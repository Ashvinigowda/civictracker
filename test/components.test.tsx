import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { I18nextProvider } from "react-i18next";
import i18n from "@/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Layout } from "@/components/Layout";
import { NavLink } from "@/components/NavLink";
import { LanguageSelector } from "@/components/LanguageSelector";
import { SEO } from "@/components/SEO";

describe("Core UI components", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
    document.title = "";
    localStorage.clear();
  });

  it("Navbar renders navigation links and toggles mobile menu", () => {
    render(
      <MemoryRouter initialEntries={["/report"]}>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByText("CivicTrack AI")).toBeInTheDocument();
    expect(screen.getAllByText("Home").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Report Issue").length).toBe(1);

    const toggleButton = screen.getByRole("button", { name: "" });
    fireEvent.click(toggleButton);
    expect(screen.getAllByText("Report Issue").length).toBe(2);
  });

  it("Footer renders brand, quick links, and support contact info", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByText("CivicTrack AI")).toBeInTheDocument();
    expect(screen.getByText(/support@civictrack\.ai/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Issues Map" })).toHaveAttribute("href", "/map");
  });

  it("Layout wraps children between Navbar and Footer", () => {
    render(
      <MemoryRouter>
        <Layout>
          <div>Main Content Area</div>
        </Layout>
      </MemoryRouter>
    );

    expect(screen.getByText("Main Content Area")).toBeInTheDocument();
    expect(screen.getByText(/All rights reserved/i)).toBeInTheDocument();
  });

  it("NavLink applies activeClassName when route is active", () => {
    render(
      <MemoryRouter initialEntries={["/track"]}>
        <NavLink to="/track" className="base-cls" activeClassName="active-cls">
          Track Link
        </NavLink>
      </MemoryRouter>
    );

    const link = screen.getByRole("link", { name: "Track Link" });
    expect(link.className).toContain("base-cls");
    expect(link.className).toContain("active-cls");
  });

  it("LanguageSelector renders initialized i18n language selector", () => {
    render(
      <I18nextProvider i18n={i18n}>
        <LanguageSelector />
      </I18nextProvider>
    );

    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("SEO updates document head tags and defaults og:image to /dashboard.png", () => {
    render(
      <SEO
        title="Public Issues Map | CivicTrack AI"
        description="Explore all reported civic issues on an interactive map."
        path="/map"
      />
    );

    expect(document.title).toBe("Public Issues Map | CivicTrack AI");
    expect(
      document.head.querySelector('meta[name="description"]')?.getAttribute("content")
    ).toBe("Explore all reported civic issues on an interactive map.");
    expect(
      document.head.querySelector('meta[property="og:image"]')?.getAttribute("content")
    ).toMatch(/\/dashboard\.png$/);
  });
});
