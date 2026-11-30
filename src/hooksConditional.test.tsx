import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HooksDemo } from "./lessons/hooks.tsx";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("A conditional hook", () => {
  it("shows the stage before enabling", () => {
    render(<HooksDemo scenarioId="conditional" repaired={false} />);
    expect(screen.getByText(/Counting is off/)).toBeTruthy();
  });

  it("shows the Rules of hooks box on the stage when counting is enabled", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<HooksDemo scenarioId="conditional" repaired={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Enable counting" }));
    const caught = screen.getByTestId("caught");
    expect(caught.textContent).toMatch(/Rules of hooks/i);
    expect(caught.textContent).toMatch(/hook/i);
  });
});
