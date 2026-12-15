import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  signUpEmail: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, refresh: vi.fn() }),
}));
vi.mock("@/lib/auth-client", () => ({
  signIn: { social: vi.fn() },
  signUp: { email: mocks.signUpEmail },
}));

import SignUpPage from "@/app/(auth)/sign-up/page";

async function submitForm() {
  fireEvent.change(screen.getByLabelText("Name"), {
    target: { value: "Ada" },
  });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "ada@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "correct-horse-battery" },
  });
  fireEvent.submit(screen.getByLabelText("Name").closest("form") as Element);
  await waitFor(() => expect(mocks.push).toHaveBeenCalled());
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  window.history.pushState({}, "", "/");
});

describe("sign-up", () => {
  it("routes straight to the generator", async () => {
    mocks.signUpEmail.mockResolvedValue({ error: null });
    render(<SignUpPage />);

    await submitForm();

    expect(mocks.signUpEmail).toHaveBeenCalledWith(
      expect.objectContaining({ callbackURL: "/generate" }),
    );
    expect(mocks.push).toHaveBeenCalledWith("/generate");
    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute(
      "href",
      "/sign-in",
    );
  });
});
