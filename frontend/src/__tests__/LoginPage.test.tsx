import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

import LoginPage from "../pages/LoginPage";

test("submits login form", async () => {
  const onLogin = vi.fn().mockResolvedValue(undefined);
  const onRegister = vi.fn().mockResolvedValue(undefined);

  render(<LoginPage onLogin={onLogin} onRegister={onRegister} />);
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: "demo" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password123" } });
  fireEvent.click(screen.getAllByRole("button", { name: "Login" })[1]);

  expect(onLogin).toHaveBeenCalledWith("demo", "password123");
});
