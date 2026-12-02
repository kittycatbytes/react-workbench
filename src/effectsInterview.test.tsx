import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EffectsDemo } from "./lessons/effects.tsx";

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function useClock() {
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
  });
}

describe("A slow response loses", () => {
  it("lets the slow Stats response paint over a later Edge click", () => {
    useClock();
    render(<EffectsDemo scenarioId="race" repaired={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Edge" }));
    fireEvent.click(screen.getByRole("button", { name: "Stats" }));
    fireEvent.click(screen.getByRole("button", { name: "Edge" }));
    advance(300);
    expect(screen.getByTestId("arrived").textContent).toBe("Edge");
    advance(1000);
    expect(screen.getByTestId("picked").textContent).toBe("Edge");
    expect(screen.getByTestId("arrived").textContent).toBe("Stats");
  });

  it("keeps the highlighted service when the previous wait is cleaned up", () => {
    useClock();
    render(<EffectsDemo scenarioId="race" repaired={true} />);
    fireEvent.click(screen.getByRole("button", { name: "Edge" }));
    fireEvent.click(screen.getByRole("button", { name: "Stats" }));
    fireEvent.click(screen.getByRole("button", { name: "Edge" }));
    advance(2000);
    expect(screen.getByTestId("picked").textContent).toBe("Edge");
    expect(screen.getByTestId("arrived").textContent).toBe("Edge");
  });
});

describe("A timer started once", () => {
  it("keeps reporting the count from the first render", () => {
    useClock();
    render(<EffectsDemo scenarioId="heartbeat" repaired={false} />);
    advance(3000);
    expect(screen.getByTestId("live").textContent).toBe("3");
    expect(screen.getByTestId("sent").textContent).toBe("0");
  });

  it("reports the count the ref saw, one tick behind the screen", () => {
    useClock();
    render(<EffectsDemo scenarioId="heartbeat" repaired={true} />);
    advance(1000);
    expect(screen.getByTestId("live").textContent).toBe("1");
    expect(screen.getByTestId("sent").textContent).toBe("0");
    advance(1000);
    advance(1000);
    expect(screen.getByTestId("live").textContent).toBe("3");
    expect(screen.getByTestId("sent").textContent).toBe("2");
  });
});
