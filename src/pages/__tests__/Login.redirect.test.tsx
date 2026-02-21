import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Login from "../Login";

const mockNavigate = vi.fn();
const mockToast = vi.fn();
const mockSignInWithPassword = vi.fn();
const mockEq = vi.fn();
const mockSelect = vi.fn(() => ({ eq: mockEq }));
const mockFrom = vi.fn(() => ({ select: mockSelect }));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mockToast }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      signInWithPassword: mockSignInWithPassword,
    },
    from: mockFrom,
  },
}));

describe("Login role-based redirect", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects admin users to /admin/overview after login", async () => {
    mockSignInWithPassword.mockResolvedValue({
      data: { user: { id: "owner-user-id" } },
      error: null,
    });
    mockEq.mockResolvedValue({
      data: [{ role: "admin" }],
      error: null,
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "demo+owner@radroom.app" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "demo123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: /enter arena/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/admin/overview");
    });
  });

  it("redirects non-admin users to /app/dashboard after login", async () => {
    mockSignInWithPassword.mockResolvedValue({
      data: { user: { id: "customer-user-id" } },
      error: null,
    });
    mockEq.mockResolvedValue({
      data: [{ role: "customer" }],
      error: null,
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "demo+customer@radroom.app" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "demo123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: /enter arena/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/app/dashboard");
    });
  });
});
