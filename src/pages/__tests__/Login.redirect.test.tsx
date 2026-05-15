import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Login from "../Login";

const { mockNavigate, mockToast, mockSignIn, mockResetPassword, mockGetUserRoles } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockToast: vi.fn(),
  mockSignIn: vi.fn(),
  mockResetPassword: vi.fn(),
  mockGetUserRoles: vi.fn(),
}));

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

vi.mock("@/integrations/appwrite/authService", () => ({
  authService: {
    signIn: mockSignIn,
    signUp: vi.fn(),
    resetPassword: mockResetPassword,
  },
}));

vi.mock("@/services", () => ({
  getUserRoles: mockGetUserRoles,
  createProfile: vi.fn(),
}));

describe("Login role-based redirect", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects admin users to /admin/overview after login", async () => {
    mockSignIn.mockResolvedValue({ userId: "owner-user-id" });
    mockGetUserRoles.mockResolvedValue([{ role: "admin" }]);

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
    mockSignIn.mockResolvedValue({ userId: "customer-user-id" });
    mockGetUserRoles.mockResolvedValue([{ role: "customer" }]);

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

  it("sends a password reset email from the login page", async () => {
    mockResetPassword.mockResolvedValue({});

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /forgot password/i }));
    fireEvent.change(screen.getByLabelText(/recovery email/i), {
      target: { value: "demo+customer@radroom.app" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));

    await waitFor(() => {
      expect(mockResetPassword).toHaveBeenCalledWith("demo+customer@radroom.app");
      expect(mockToast).toHaveBeenCalledWith({
        title: "Reset link sent",
        description: "Check your email for the password reset link.",
      });
    });
  });

  it("shows the same reset message when the recovery email is not registered", async () => {
    mockResetPassword.mockRejectedValue(new Error("User with the requested ID could not be found."));

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /forgot password/i }));
    fireEvent.change(screen.getByLabelText(/recovery email/i), {
      target: { value: "missing@radroom.app" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));

    await waitFor(() => {
      expect(mockResetPassword).toHaveBeenCalledWith("missing@radroom.app");
      expect(mockToast).toHaveBeenCalledWith({
        title: "Reset link sent",
        description: "Check your email for the password reset link.",
      });
    });
    expect(mockToast).not.toHaveBeenCalledWith(
      expect.objectContaining({ title: "Reset failed" })
    );
  });
});
