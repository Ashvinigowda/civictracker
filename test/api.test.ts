import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getIssues,
  getIssueById,
  reportIssue,
  updateIssueStatus,
  signupUser,
  loginUser,
  assignIssue,
  getNotifications,
} from "@/lib/api";

function mockJsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("API client", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    localStorage.clear();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getIssues fetches all issues and appends role query parameter when provided", async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse([{ id: "CIV-1" }]));
    const all = await getIssues();
    expect(all).toEqual([{ id: "CIV-1" }]);
    expect(fetchMock).toHaveBeenCalledWith(`${window.location.origin}/api/issues`);

    fetchMock.mockResolvedValueOnce(mockJsonResponse([{ id: "CIV-2" }]));
    const filtered = await getIssues("PWD");
    expect(filtered).toEqual([{ id: "CIV-2" }]);
    expect(fetchMock).toHaveBeenLastCalledWith(
      `${window.location.origin}/api/issues?role=PWD`
    );
  });

  it("getIssues throws on non-ok response", async () => {
    fetchMock.mockResolvedValueOnce(new Response("Server error", { status: 500 }));
    await expect(getIssues()).rejects.toThrow("Failed to fetch issues");
  });

  it("getIssueById returns null on 404, throws on other errors, and returns issue on 200", async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ id: "CIV-1001" }));
    await expect(getIssueById("CIV-1001")).resolves.toEqual({ id: "CIV-1001" });

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));
    await expect(getIssueById("MISSING")).resolves.toBeNull();

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    await expect(getIssueById("CIV-ERR")).rejects.toThrow("Failed to fetch issue");
  });

  it("reportIssue appends autoClassify when image is present and attaches Bearer token", async () => {
    localStorage.setItem("auth", JSON.stringify({ token: "jwt-123" }));
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ id: "CIV-999" }));

    const formData = new FormData();
    formData.append("type", "Pothole");
    formData.append("image", new Blob(["img"], { type: "image/png" }), "road.png");

    const result = await reportIssue(formData);
    expect(result).toEqual({ id: "CIV-999" });
    expect(formData.get("autoClassify")).toBe("true");

    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ Authorization: "Bearer jwt-123" });
  });

  it("reportIssue handles malformed auth in localStorage without crashing", async () => {
    localStorage.setItem("auth", "{bad-json");
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ id: "CIV-100" }));

    const formData = new FormData();
    formData.append("type", "Garbage");
    await reportIssue(formData);

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers).toEqual({});
  });

  it("updateIssueStatus sends JSON without file and FormData with file", async () => {
    localStorage.setItem("auth", JSON.stringify({ token: "jwt-admin" }));

    fetchMock.mockResolvedValueOnce(mockJsonResponse({ id: "CIV-1", status: "In Progress" }));
    await updateIssueStatus("CIV-1", "In Progress");
    expect(fetchMock.mock.calls[0][0]).toBe("/api/issues/CIV-1/status");
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer jwt-admin",
      },
      body: JSON.stringify({ status: "In Progress" }),
    });

    fetchMock.mockResolvedValueOnce(mockJsonResponse({ id: "CIV-1", status: "Resolved" }));
    const file = new File(["done"], "proof.png", { type: "image/png" });
    await updateIssueStatus("CIV-1", "Resolved", file);
    const secondCallInit = fetchMock.mock.calls[1][1];
    expect(secondCallInit.method).toBe("PATCH");
    expect(secondCallInit.body).toBeInstanceOf(FormData);
    expect((secondCallInit.body as FormData).get("status")).toBe("Resolved");
    expect((secondCallInit.body as FormData).get("image")).toBe(file);
  });

  it("signupUser and loginUser handle success and failure responses", async () => {
    const authPayload = {
      user: { id: "u1", name: "Ada", email: "ada@example.com", role: "USER" },
      token: "tok",
    };

    fetchMock.mockResolvedValueOnce(mockJsonResponse(authPayload));
    await expect(
      signupUser({ name: "Ada", email: "ada@example.com", password: "secret" })
    ).resolves.toEqual(authPayload);

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 400 }));
    await expect(
      signupUser({ name: "Ada", email: "ada@example.com", password: "secret" })
    ).rejects.toThrow("Signup failed");

    fetchMock.mockResolvedValueOnce(mockJsonResponse(authPayload));
    await expect(loginUser("ada@example.com", "secret")).resolves.toEqual(authPayload);

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
    await expect(loginUser("ada@example.com", "wrong")).rejects.toThrow("Login failed");
  });

  it("assignIssue sends PATCH with role and auth token", async () => {
    localStorage.setItem("auth", JSON.stringify({ token: "jwt-admin" }));
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ id: "CIV-1", status: "Assigned" }));

    const updated = await assignIssue("CIV-1", "BBMP");
    expect(updated).toEqual({ id: "CIV-1", status: "Assigned" });
    expect(fetchMock).toHaveBeenCalledWith("/api/issues/CIV-1/assign", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer jwt-admin",
      },
      body: JSON.stringify({ role: "BBMP" }),
    });
  });

  it("getNotifications returns notifications and throws on error", async () => {
    fetchMock.mockResolvedValueOnce(
      mockJsonResponse([{ id: 1, message: "Updated", time: "now", read: false }])
    );
    await expect(getNotifications()).resolves.toHaveLength(1);

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    await expect(getNotifications()).rejects.toThrow("Failed to fetch notifications");
  });
});
