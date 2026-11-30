import { useCallback, useEffect, useState } from "react";
import { sample } from "../workbench/sample.ts";
import type { DemoProps, Lesson } from "../workbench/types.ts";
import { CatchBoundary, RenderMark } from "../workbench/bits.tsx";

function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((value) => !value), []);
  return [on, toggle] as const;
}

function useSeconds(active: boolean) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [active]);
  return seconds;
}

function Lamp({
  on,
  onToggle,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={on ? "lamp on" : "lamp"}
      aria-pressed={on}
      onClick={onToggle}
    >
      <span className="bulb" />
      {label}: {on ? "On" : "Off"}
    </button>
  );
}

function OneLamp() {
  const [on, toggle] = useToggle(false);
  const seconds = useSeconds(on);
  return (
    <div className="widget stack">
      <RenderMark name="panel" />
      <Lamp on={on} onToggle={toggle} label="Lamp" />
      <p className="readout">
        Lit for <strong data-testid="seconds">{seconds}</strong>s
      </p>
      <p className="hint">The count pauses while the lamp is off, and it keeps its place.</p>
    </div>
  );
}

function TwoLamps() {
  const [left, toggleLeft] = useToggle(false);
  const [right, toggleRight] = useToggle(true);
  return (
    <div className="widget stack">
      <RenderMark name="panel" />
      <div className="row">
        <Lamp on={left} onToggle={toggleLeft} label="Left" />
        <Lamp on={right} onToggle={toggleRight} label="Right" />
      </div>
      <p className="hint">Two calls to useToggle. Two pieces of state.</p>
    </div>
  );
}

function BrokenCounter({ enabled }: { enabled: boolean }) {
  // Always keep one hook, then add count only when enabled. That is a real
  // "I do not need this state yet" mistake, and it changes the hook list length.
  const [label] = useState("Count");
  if (!enabled) {
    return <p className="hint">Counting is off. Enable it to start a counter.</p>;
  }
  // oxlint-disable-next-line react/rules-of-hooks -- conditional useState is the failure this scenario shows
  const [count, setCount] = useState(0);
  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      {label}: {count}
    </button>
  );
}

function FixedCounter({ enabled }: { enabled: boolean }) {
  const [label] = useState("Count");
  const [count, setCount] = useState(0);
  if (!enabled) {
    return <p className="hint">Counting is off. Enable it, then press count.</p>;
  }
  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      {label}: {count}
    </button>
  );
}

function BrokenHooks({ repaired }: { repaired: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  return (
    <div className="widget stack">
      <button type="button" onClick={() => setEnabled(true)} disabled={enabled}>
        Enable counting
      </button>
      {repaired && enabled ? (
        <p className="hint">useState already ran. Enabling only changes what you see.</p>
      ) : null}
      <CatchBoundary
        resetKey={String(resetKey)}
        title="Rules of hooks"
        onReset={() => {
          setEnabled(false);
          setResetKey((value) => value + 1);
        }}
      >
        {repaired ? <FixedCounter enabled={enabled} /> : <BrokenCounter enabled={enabled} />}
      </CatchBoundary>
    </div>
  );
}

const customCode = sample`
  function useToggle(initial = false) {
    const [on, setOn] = useState(initial);
    const toggle = useCallback(() => setOn((value) => !value), []);
    return [on, toggle];
  }

  function useSeconds(active) {
    const [seconds, setSeconds] = useState(0);
    useEffect(() => {
      if (!active) return;
      const id = setInterval(() => setSeconds((value) => value + 1), 1000);
      return () => clearInterval(id);
    }, [active]);
    return seconds;
  }

  function OneLamp() {
    const [on, toggle] = useToggle(false);
    const seconds = useSeconds(on);
    return (
      <>
        <button onClick={toggle}>Lamp: {on ? "On" : "Off"}</button>
        <p>Lit for {seconds}s</p>
        <p>The count pauses while the lamp is off, and it keeps its place.</p>
      </>
    );
  }
`;

const twoCode = sample`
  function TwoLamps() {
    const [left, toggleLeft] = useToggle(false); //useToggle defined off-screen
    const [right, toggleRight] = useToggle(true);
    return (
      <>
        <button onClick={toggleLeft}>Left: {left ? "On" : "Off"}</button>
        <button onClick={toggleRight}>Right: {right ? "On" : "Off"}</button>
        <p>Two calls to useToggle. Two pieces of state.</p>
      </>
    );
  }
`;

const brokenCode = sample`
  function Panel() {
    const [enabled, setEnabled] = useState(false);
    return (
      <>
        <button onClick={() => setEnabled(true)}>Enable counting</button>
        <Counter enabled={enabled} />
      </>
    );
  }

  function Counter({ enabled }) {
    const [label] = useState("Count");
    if (!enabled) {
      return <p>Counting is off. Enable it to start a counter.</p>;
    }
    const [count, setCount] = useState(0); /*focus*/
    return (
      <button onClick={() => setCount((value) => value + 1)}>
        {label}: {count}
      </button>
    );
  }
`;

const hooksFixed = sample`
  function Panel() {
    const [enabled, setEnabled] = useState(false);
    return (
      <>
        <button onClick={() => setEnabled(true)}>Enable counting</button>
        <Counter enabled={enabled} />
      </>
    );
  }

  function Counter({ enabled }) {
    const [label] = useState("Count");
    const [count, setCount] = useState(0); /*focus*/
    if (!enabled) {
      return <p>Counting is off. Enable it, then press count.</p>;
    }
    return (
      <button onClick={() => setCount((value) => value + 1)}>
        {label}: {count}
      </button>
    );
  }
`;
export function HooksDemo({ scenarioId, repaired }: DemoProps) {
  if (scenarioId === "two") return <TwoLamps />;
  if (scenarioId === "conditional") return <BrokenHooks repaired={repaired} />;
  return <OneLamp />;
}

export const hooksLesson: Lesson = {
  id: "hooks",
  kicker: "custom hooks",
  title: "Hooks are just functions",
  blurb:
    "A custom hook shares logic. It does not share state, and it has to run in the same order every render.",
  Demo: HooksDemo,
  scenarios: [
    {
      id: "custom",
      label: "Two custom hooks",
      tease: "useToggle and useSeconds are functions that call hooks.",
      tryThis: "Turn the lamp on, wait, then turn it off.",
      code: customCode.text,
      focus: [1, 7, 18, 19],
      explanation: (
        <>
          <p>
            <code>useToggle</code> and <code>useSeconds</code> are functions that call
            hooks. That is the whole definition of a custom hook. The names start with{" "}
            <code>use</code> so the linter can check them. This component calls both
            at the top, on every render, in the same order.
          </p>
          <p>
            <code>useState</code> takes the initial value and returns the value for
            this render plus a setter. <code>useToggle</code> passes{" "}
            <code>initial</code> in. <code>useCallback</code> takes the toggle
            function and a list of the values that function reads from this render.
            The list is empty, because the toggle only calls <code>setOn</code>,
            which does not change, so the function handed back stays the same.
          </p>
          <p>
            <code>useEffect</code> takes a function that runs after paint, and a list
            of the values that function reads. The function may return a cleanup.
            React runs that cleanup before the effect runs again.{" "}
            <code>useSeconds</code> lists <code>active</code>. Turning the lamp off
            changes <code>active</code>, the effect cleans up, and the interval
            stops. The count stays where it was. Turn the lamp on and the count
            continues.
          </p>
        </>
      ),
    },
    {
      id: "two",
      label: "Two calls, two states",
      tease: "The same hook does not share state between calls.",
      tryThis: "Toggle each lamp.",
      code: twoCode.text,
      focus: [2, 3],
      explanation: (
        <>
          <p>
            Both lamps call <code>useToggle</code>. Each call gets its own state.
            Custom hooks do not share data across components, and two calls in one
            component do not share either. There is no registry behind the function.
          </p>
          <p>
            If you want shared state, lift it or put it in context. The hook only
            shares the logic.
          </p>
        </>
      ),
    },
    {
      id: "conditional",
      label: "A conditional hook",
      tease: "Putting useState after \"only when enabled\" changes the hook list and React throws.",
      tryThis: "Press Enable counting. Then reset the boundary.",
      code: brokenCode.text,
      focus: brokenCode.focus,
      explanation: (
        <>
          <p>
            The author always keeps a label in state, then only creates the count after
            counting is on. That feels thrifty. It is not how hooks work.
          </p>
          <p>
            <code>useState</code> takes the initial value and returns the value for
            this render plus a setter. Hooks are a list on the component, in call
            order. The first render calls one <code>useState</code> and returns early.
            Enable counting and the next render calls a second <code>useState</code>.
            React compares the lists, sees a different length, and throws. The copper{" "}
            <code>Rules of hooks</code> box on the stage is that throw.
          </p>
          <p>
            The boundary catches it so the workbench stays up. Reset boundary mounts a
            fresh component with a legal hook list. The same throw happens for a hook
            inside a loop, or after a conditional return that skips hooks you already
            started calling.
          </p>
          <p>Call hooks at the top, every render, in the same order.</p>
        </>
      ),
      repair: {
        code: hooksFixed.text,
        focus: hooksFixed.focus,
        tryThis: "Press Enable counting, then press the count button.",
        explanation: (
          <>
            <p>
              <code>useState</code> takes the initial value and returns the value for
              this render plus a setter. Both calls run on every render, before the
              early return. Enable counting only changes what you see. The hook list
              React stored on the first render is the list on the next one.
            </p>
            <p>
              Press count after you enable it. The number moves. The broken version added
              the count hook only after counting was on, and React threw because the list
              changed length.
            </p>
          </>
        ),
      },
    },
  ],
};
