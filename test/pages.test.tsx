import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import Index from "@/pages/Index";
import ReportIssue from "@/pages/ReportIssue";
import TrackComplaint from "@/pages/TrackComplaint";
import IssuesMap from "@/pages/IssuesMap";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import AdminDashboard from "@/pages/AdminDashboard";
import MemberDashboard from "@/pages/MemberDashboard";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import NotFound from "@/pages/NotFound";
import App from "@/App";
import { AuthProvider } from "@/contexts/AuthContext";
import * as api from "@/lib/api";
import { mockIssues } from "@/data/mockData";

vi.mock("react-leaflet", () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="leaflet-map">{children}</div>
  ),
  TileLayer: ({ url }: { url: string }) => <div data-testid="tile-layer" data-url={url} />,
  Marker: ({
    children,
    eventHandlers,
  }: {
    children: React.ReactNode;
    eventHandlers?: { click?: () => void };
  }) => (
    <button data-testid="map-marker" onClick={() => eventHandlers?.click?.()}>
      {children}
    </button>
  ),
  Popup: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("leaflet", () => ({
  divIcon: vi.fn(() => ({})),
}));

function renderWithProviders(ui: React.ReactNode, initialEntries = ["/"]) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <ThemeProvider attribute="class" defaultTheme="light">
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={initialEntries}>
          <AuthProvider>{ui}</AuthProvider>
        </MemoryRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

describe("Pages and endpoints", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    vi.restoreAllMocks();
    document.head.innerHTML = "";
    document.title = "";
  });

  it("Index displays landing hero and computed stats from issues", async () => {
    vi.spyOn(api, "getIssues").mockResolvedValueOnce(mockIssues);
    renderWithProviders(<Index />, ["/"]);

    expect(screen.getByText(/Report Civic/i)).toBeInTheDocument();
    const images = within(screen.getByRole("main")).getAllByRole("img");
    expect(images.map((img) => img.getAttribute("src"))).toEqual([
      "/images/hero-pothole.jpg",
      "/images/step-upload.jpg",
      "/images/step-detect.jpg",
      "/images/step-resolve.jpg",
    ]);
    for (const issue of mockIssues) {
      expect(issue.image).toMatch(/^\/images\/.+\.jpg$/);
    }
    await waitFor(() => {
      expect(screen.getByText("Total Reported")).toBeInTheDocument();
      expect(screen.getByText(String(mockIssues.length))).toBeInTheDocument();
    });
    expect(document.title).toContain("CivicTrack AI");
  });

  it("ReportIssue submits form data and renders assigned complaint ID", async () => {
    vi.spyOn(api, "reportIssue").mockResolvedValueOnce({
      ...mockIssues[0],
      id: "CIV-7777",
    });

    renderWithProviders(<ReportIssue />, ["/report"]);

    fireEvent.change(screen.getByPlaceholderText("Address or landmark"), {
      target: { value: "Indiranagar 100ft Road" },
    });
    fireEvent.change(screen.getByPlaceholderText("Add specific details..."), {
      target: { value: "Large pothole near junction" },
    });

    // Open Select and pick Pothole
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(await screen.findByText("Pothole"));

    fireEvent.click(screen.getByRole("button", { name: "Submit Report" }));

    await waitFor(() => {
      expect(screen.getByText("Issue Reported")).toBeInTheDocument();
      expect(screen.getByText("CIV-7777")).toBeInTheDocument();
    });
  });

  it("TrackComplaint finds an issue by ID and handles missing IDs", async () => {
    vi.spyOn(api, "getIssueById")
      .mockResolvedValueOnce(mockIssues[0])
      .mockResolvedValueOnce(null);

    renderWithProviders(<TrackComplaint />, ["/track"]);

    const input = screen.getByPlaceholderText("ID: e.g. CIV-1001");
    fireEvent.change(input, { target: { value: "CIV-1001" } });
    fireEvent.click(screen.getByRole("button", { name: "Track Status" }));

    await waitFor(() => {
      expect(screen.getByText("CIV-1001")).toBeInTheDocument();
      expect(screen.getByText("MG Road, Sector 14")).toBeInTheDocument();
    });

    fireEvent.change(input, { target: { value: "CIV-NONE" } });
    fireEvent.click(screen.getByRole("button", { name: "Track Status" }));

    await waitFor(() => {
      expect(screen.getByText("No Record Found")).toBeInTheDocument();
    });
  });

  it("IssuesMap renders markers and opens issue details on marker click", async () => {
    vi.spyOn(api, "getIssues").mockResolvedValueOnce(mockIssues.slice(0, 2));
    renderWithProviders(<IssuesMap />, ["/map"]);

    const tileLayer = await screen.findByTestId("tile-layer");
    expect(tileLayer).toHaveAttribute(
      "data-url",
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    );

    const markers = await screen.findAllByTestId("map-marker");
    expect(markers).toHaveLength(2);

    const issueListCard = screen.getByText(mockIssues[0].location).closest("button");
    expect(issueListCard).not.toBeNull();
    expect(issueListCard).not.toHaveClass("hover:bg-black/5");
    expect(issueListCard).toHaveClass("hover:bg-muted/60");

    fireEvent.click(markers[0]);
    expect(await screen.findByText(/Reported on 2026-02-15/i)).toBeInTheDocument();
    expect(screen.getByText(mockIssues[0].description)).toBeInTheDocument();

    const closeButton = screen.getByRole("button", { name: "Close issue details" });
    expect(closeButton).not.toHaveClass("hover:bg-black/5");
    expect(closeButton).toHaveClass("hover:bg-muted/60");
  });

  it("index.css defines dark mode rules for progress badge and Leaflet map", () => {
    const css = fs.readFileSync(path.resolve(process.cwd(), "src/index.css"), "utf-8");
    expect(css).toMatch(/\.civic-badge-progress\s*\{[^}]*dark:/s);
    expect(css).toMatch(/\.dark\s+\.leaflet-tile-pane\s*\{[^}]*filter:/s);
    expect(css).toMatch(/\.dark\s+\.leaflet-popup-content-wrapper[\s\S]*\.dark\s+\.leaflet-popup-tip/);
  });

  it("Login and Signup render forms and authenticate users", async () => {
    const loginSpy = vi.spyOn(api, "loginUser").mockResolvedValueOnce({
      user: { id: "1", name: "Citizen", email: "c@civic.ai", role: "USER" },
      token: "t1",
    });

    const { container } = renderWithProviders(<Login />, ["/login"]);
    const inputs = container.querySelectorAll("input");
    fireEvent.change(inputs[0], { target: { value: "c@civic.ai" } });
    fireEvent.change(inputs[1], { target: { value: "pass123" } });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith("c@civic.ai", "pass123");
    });

    const signupSpy = vi.spyOn(api, "signupUser").mockResolvedValueOnce({
      user: { id: "2", name: "Rohan", email: "r@civic.ai", role: "USER" },
      token: "t2",
    });

    const signupView = renderWithProviders(<Signup />, ["/signup"]);
    const signupInputs = signupView.container.querySelectorAll("input");
    fireEvent.change(signupInputs[0], { target: { value: "Rohan" } });
    fireEvent.change(signupInputs[1], { target: { value: "r@civic.ai" } });
    fireEvent.change(signupInputs[2], { target: { value: "pass123" } });
    fireEvent.click(signupView.getByRole("button", { name: "Sign Up" }));

    await waitFor(() => {
      expect(signupSpy).toHaveBeenCalledWith({
        name: "Rohan",
        email: "r@civic.ai",
        password: "pass123",
        role: undefined,
      });
    });
  });

  it("AdminDashboard and MemberDashboard render issues and stats", async () => {
    vi.spyOn(api, "getIssues").mockResolvedValue(mockIssues.slice(0, 2));
    vi.spyOn(api, "getNotifications").mockResolvedValue([
      { id: 1, message: "New issue reported", time: "1m ago", read: false },
    ]);

    localStorage.setItem(
      "auth",
      JSON.stringify({
        user: { id: "a1", name: "Admin User", email: "a@civic.ai", role: "ADMIN" },
        token: "adm-tok",
      })
    );

    renderWithProviders(<AdminDashboard />, ["/admin"]);
    expect(await screen.findByText("CivicTrack Admin")).toBeInTheDocument();
    expect(await screen.findByText("CIV-1001")).toBeInTheDocument();
    const adminThemeToggles = await screen.findAllByRole("button", {
      name: /switch to dark mode/i,
    });
    expect(adminThemeToggles).toHaveLength(2);
    expect(screen.getByText("Dark Mode")).toBeInTheDocument();

    localStorage.setItem(
      "auth",
      JSON.stringify({
        user: { id: "m1", name: "Officer", email: "m@civic.ai", role: "BBMP" },
        token: "mem-tok",
      })
    );
    const memberView = renderWithProviders(<MemberDashboard />, ["/member"]);
    expect(await screen.findByText("Member Dashboard")).toBeInTheDocument();
    expect(
      await within(memberView.container).findByRole("button", {
        name: /switch to dark mode/i,
      })
    ).toBeInTheDocument();
  });

  it("PrivacyPolicy and TermsOfService render legal pages with SEO metadata", () => {
    renderWithProviders(<PrivacyPolicy />, ["/privacy"]);
    expect(screen.getByRole("heading", { name: "Privacy Policy" })).toBeInTheDocument();
    expect(document.title).toBe("Privacy Policy | CivicTrack AI");

    renderWithProviders(<TermsOfService />, ["/terms"]);
    expect(screen.getByRole("heading", { name: "Terms of Service" })).toBeInTheDocument();
    expect(document.title).toBe("Terms of Service | CivicTrack AI");
  });

  it("NotFound renders 404 page with noindex meta tag", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderWithProviders(
      <Routes>
        <Route path="*" element={<NotFound />} />
      </Routes>,
      ["/does-not-exist"]
    );

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Return to Home" })).toHaveAttribute("href", "/");
    expect(
      document.head.querySelector('meta[name="robots"]')?.getAttribute("content")
    ).toBe("noindex, nofollow");
    errorSpy.mockRestore();
  });

  it("App redirects unauthenticated /admin access to /login", async () => {
    window.history.pushState({}, "", "/admin");
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Login" })).toBeInTheDocument();
  });
});
