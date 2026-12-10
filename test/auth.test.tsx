import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider, useAuth as useAuthFromContext } from "@/contexts/AuthContext";
import { useAuth as useAuthHook } from "@/hooks/useAuth";
import * as api from "@/lib/api";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function AuthProbe() {
  const { user, token, login, signup, logout } = useAuthFromContext();
  return (
    <div>
      <span data-testid="user">{user ? `${user.name}:${user.role}` : "none"}</span>
      <span data-testid="token">{token ?? "none"}</span>
      <button onClick={() => login("admin@civic.ai", "pass")}>login</button>
      <button onClick={() => signup("Sam", "sam@civic.ai", "pass", "BBMP")}>signup</button>
      <button onClick={logout}>logout</button>
    </div>
  );
}

describe("AuthContext and useAuth", () => {
  beforeEach(() => {
    localStorage.clear();
    mockNavigate.mockReset();
    vi.restoreAllMocks();
  });

  it("throws if useAuth is called outside AuthProvider", () => {
    function Broken() {
      useAuthHook();
      return null;
    }
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Broken />)).toThrow("useAuth must be used within AuthProvider");
    spy.mockRestore();
  });

  it("hydrates auth state from localStorage on mount", async () => {
    localStorage.setItem(
      "auth",
      JSON.stringify({
        user: { id: "1", name: "Maya", email: "maya@civic.ai", role: "ADMIN" },
        token: "stored-token",
      })
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <AuthProbe />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("Maya:ADMIN");
      expect(screen.getByTestId("token")).toHaveTextContent("stored-token");
    });
  });

  it("clears invalid JSON in localStorage without crashing", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("auth", "not-valid-json");

    render(
      <MemoryRouter>
        <AuthProvider>
          <AuthProbe />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(localStorage.getItem("auth")).toBeNull();
      expect(screen.getByTestId("user")).toHaveTextContent("none");
    });
    errorSpy.mockRestore();
  });

  it("redirects by role on login, signup, and logout", async () => {
    vi.spyOn(api, "loginUser").mockResolvedValueOnce({
      user: { id: "1", name: "Admin", email: "admin@civic.ai", role: "ADMIN" },
      token: "admin-jwt",
    });
    vi.spyOn(api, "signupUser").mockResolvedValueOnce({
      user: { id: "2", name: "Sam", email: "sam@civic.ai", role: "BBMP" },
      token: "bbmp-jwt",
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <AuthProbe />
        </AuthProvider>
      </MemoryRouter>
    );

    await act(async () => {
      screen.getByText("login").click();
    });
    expect(mockNavigate).toHaveBeenCalledWith("/admin");
    expect(JSON.parse(localStorage.getItem("auth") || "{}").token).toBe("admin-jwt");

    await act(async () => {
      screen.getByText("signup").click();
    });
    expect(mockNavigate).toHaveBeenCalledWith("/member");
    expect(screen.getByTestId("user")).toHaveTextContent("Sam:BBMP");

    act(() => {
      screen.getByText("logout").click();
    });
    expect(mockNavigate).toHaveBeenCalledWith("/");
    expect(localStorage.getItem("auth")).toBeNull();
    expect(screen.getByTestId("user")).toHaveTextContent("none");
  });
});
