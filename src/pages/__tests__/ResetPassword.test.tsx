import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ResetPassword from "../ResetPassword";

const { mockNavigate, mockToast, mockCompletePasswordRecovery } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockToast: vi.fn(),
  mockCompletePasswordRecovery: vi.fn(),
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
    completePasswordRecovery: mockCompletePasswordRecovery,
  },
}));

describe("ResetPassword", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits recovery params and the new password", async () => {
    mockCompletePasswordRecovery.mockResolvedValue({});

    render(
      <MemoryRouter initialEntries={["/reset-password?userId=user-123&secret=secret-abc"]}>
        <Routes>
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: "new-password-123" },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "new-password-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /reset password/i }));

    await waitFor(() => {
      expect(mockCompletePasswordRecovery).toHaveBeenCalledWith(
        "user-123",
        "secret-abc",
        "new-password-123"
      );
      expect(mockNavigate).toHaveBeenCalledWith("/login");
    });
  });
});
