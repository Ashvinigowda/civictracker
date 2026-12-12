import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { I18nextProvider } from "react-i18next";
import { ThemeProvider } from "next-themes";
import i18n from "@/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Layout } from "@/components/Layout";
import { NavLink } from "@/components/NavLink";
import { LanguageSelector } from "@/components/LanguageSelector";
import { SEO } from "@/components/SEO";
import { ThemeToggle } from "@/components/ThemeToggle";
import App from "@/App";

describe("Core UI components", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
    document.title = "";
    document.documentElement.classList.remove("dark");
    localStorage.clear();
  });

  it("Navbar renders navigation links and toggles mobile menu", async () => {
    render(
      <ThemeProvider attribute="class" defaultTheme="light">
        <MemoryRouter initialEntries={["/report"]}>
          <Navbar />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(screen.getByText("CivicTrack AI")).toBeInTheDocument();
    expect(screen.getByAltText("CivicTrack AI logo")).toHaveAttribute("src", "/favicon.png");
    expect(screen.getAllByText("Home").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Report Issue").length).toBe(1);
    expect(
      await screen.findByRole("button", { name: /switch to dark mode/i })
    ).toBeInTheDocument();

    const toggleButton = screen.getByRole("button", { name: "" });
    fireEvent.click(toggleButton);
    expect(screen.getAllByText("Report Issue").length).toBe(2);
    expect(screen.getByText("Dark Mode")).toBeInTheDocument();
  });

  it("Footer renders brand, quick links, legal links, support contact info, and theme-matched surface", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const footer = container.querySelector("footer");
    expect(footer).toHaveClass("bg-card", "text-card-foreground");
    expect(footer?.className).not.toContain("dark:bg-slate-900");
    expect(screen.getByText("CivicTrack AI")).toBeInTheDocument();
    expect(screen.getByAltText("CivicTrack AI logo")).toHaveAttribute("src", "/favicon.png");
    expect(screen.getByText(/support@civictrack\.ai/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Issues Map" })).toHaveAttribute("href", "/map");
    expect(screen.getAllByRole("link", { name: "Privacy Policy" })[0]).toHaveAttribute("href", "/privacy");
    expect(screen.getAllByRole("link", { name: "Terms of Service" })[0]).toHaveAttribute("href", "/terms");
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

  it("ThemeToggle always has an accessible name, toggles dark class, and respects system-dark resolution", async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-color-scheme: dark)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      render(
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ThemeToggle />
        </ThemeProvider>
      );

      const toggle = await screen.findByRole("button", { name: /switch to light mode/i });
      expect(document.documentElement).toHaveClass("dark");

      fireEvent.click(toggle);
      expect(await screen.findByRole("button", { name: /switch to dark mode/i })).toBeInTheDocument();
      expect(document.documentElement).not.toHaveClass("dark");
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("ThemeToggle renders visible label in span alongside aria-label when showLabel is true", async () => {
    render(
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        <ThemeToggle showLabel variant="outline" className="custom-toggle" />
      </ThemeProvider>
    );

    const toggle = await screen.findByRole("button", { name: /switch to dark mode/i });
    expect(toggle).toHaveClass("custom-toggle");
    expect(screen.getByText("Dark Mode")).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(await screen.findByRole("button", { name: /switch to light mode/i })).toBeInTheDocument();
    expect(screen.getByText("Light Mode")).toBeInTheDocument();
  });

  it("App mounts ThemeProvider and honors persisted dark theme in localStorage", async () => {
    localStorage.setItem("theme", "dark");
    window.history.pushState({}, "", "/");
    render(<App />);

    await waitFor(() => {
      expect(document.documentElement).toHaveClass("dark");
    });
  });
});
