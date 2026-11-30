import { useId, useRef, useState } from "react";
import { sample } from "../workbench/sample.ts";
import type { DemoProps, Lesson } from "../workbench/types.ts";
import { RenderMark, useConsoleLines, WarningList } from "../workbench/bits.tsx";
import { JsApi } from "../workbench/JsApi.tsx";

function ControlledField() {
  const id = useId();
  const [name, setName] = useState("");
  return (
    <div className="widget stack">
      <RenderMark name="field" />
      <label htmlFor={id}>Name</label>
      <input
        id={id}
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <p className="hint" data-testid="length">
        {name.length} characters
      </p>
    </div>
  );
}

function UncontrolledField() {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [submitted, setSubmitted] = useState("(not read yet)");
  return (
    <div className="widget stack">
      <RenderMark name="field" />
      <label htmlFor={id}>Name</label>
      <input id={id} type="text" ref={ref} defaultValue="" />
      <button type="button" onClick={() => setSubmitted(ref.current?.value || "(empty)")}>
        Read value
      </button>
      <p className="readout">
        Read <strong data-testid="submitted">{submitted}</strong>
      </p>
    </div>
  );
}

function FrozenField({ repaired }: { repaired: boolean }) {
  const id = useId();
  const [name, setName] = useState("Ada");
  const lines = useConsoleLines();
  if (repaired) {
    return (
      <div className="widget stack">
        <RenderMark name="field" />
        <label htmlFor={id}>Name</label>
        <input
          id={id}
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <p className="hint" data-testid="length">
          {name.length} characters
        </p>
      </div>
    );
  }
  return (
    <div className="widget stack">
      <RenderMark name="field" />
      <label htmlFor={id}>Name</label>
      <input id={id} type="text" value="you cannot edit this" />
      <WarningList lines={lines} />
    </div>
  );
}

function FlipField() {
  const id = useId();
  const [name, setName] = useState<string | undefined>(undefined);
  const lines = useConsoleLines();
  const controlled = name !== undefined;
  return (
    <div className="widget stack">
      <RenderMark name="field" />
      <label htmlFor={id}>Name</label>
      <input
        id={id}
        type="text"
        {...(controlled ? { value: name } : { defaultValue: "start here" })}
        onChange={(event) => {
          if (controlled) setName(event.target.value);
        }}
      />
      <button type="button" onClick={() => setName("now controlled")} disabled={controlled}>
        Make it controlled
      </button>
      <p className="hint" data-testid="mode">
        {controlled ? "Controlled. Typing renders." : "Uncontrolled. Typing does not render."}
      </p>
      <WarningList lines={lines} />
    </div>
  );
}

const controlledCode = sample`
  function ControlledField() {
    const id = useId();
    const [name, setName] = useState("");
    return (
      <>
        <label htmlFor={id}>Name</label>
        <input
          id={id}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <p>{name.length} characters</p>
      </>
    );
  }
`;

const uncontrolledCode = sample`
  function UncontrolledField() {
    const ref = useRef(null);
    const [submitted, setSubmitted] = useState("(not read yet)");
    return (
      <>
        <label>Name</label>
        <input ref={ref} defaultValue="" />
        <button onClick={() => setSubmitted(ref.current.value)}>
          Read value
        </button>
        <p>Read {submitted}</p>
      </>
    );
  }
`;

const frozenCode = sample`
  function FrozenField() {
    return (
      <>
        <label>Name</label>
        <input value="you cannot edit this" />
      </>
    );
  }
`;

const flipCode = sample`
  function FlipField() {
    const [name, setName] = useState(undefined);
    const controlled = name !== undefined;
    return (
      <>
        <label>Name</label>
        <input
          {...(controlled ? { value: name } : { defaultValue: "start here" })}
          onChange={(event) => {
            if (controlled) setName(event.target.value);
          }}
        />
        <button onClick={() => setName("now controlled")} disabled={controlled}>
          Make it controlled
        </button>
        <p>
          {controlled
            ? "Controlled. Typing renders."
            : "Uncontrolled. Typing does not render."}
        </p>
      </>
    );
  }
`;

const frozenFixed = sample`
  function FrozenField() {
    const [name, setName] = useState("Ada");
    return (
      <>
        <label>Name</label>
        <input value={name} onChange={(event) => setName(event.target.value)} /> /*focus*/
        <p>{name.length} characters</p>
      </>
    );
  }
`;

export function FormsDemo({ scenarioId, repaired }: DemoProps) {
  if (scenarioId === "uncontrolled") return <UncontrolledField />;
  if (scenarioId === "frozen") return <FrozenField repaired={repaired} />;
  if (scenarioId === "flip") return <FlipField />;
  return <ControlledField />;
}

export const formsLesson: Lesson = {
  id: "forms",
  kicker: "inputs",
  title: "Controlled and uncontrolled",
  blurb:
    "An input either takes its value from React state on every render, or keeps what the DOM has.",
  Demo: FormsDemo,
  scenarios: [
    {
      id: "controlled",
      label: "Controlled",
      tease: "The input shows state. Every keystroke writes state and renders.",
      tryThis: "Type a few letters.",
      code: controlledCode.text,
      focus: [2, 8, 9],
      explanation: (
        <>
          <p>
            <code>value</code> and <code>onChange</code> are the two props of a
            controlled input. <code>value</code> is the string React writes into the
            field. <code>onChange</code> is the function React calls with the DOM
            event, and that function writes the next string into state. React
            renders, and the input shows the new state. That round trip is why the
            character count and the render mark move on every keystroke.
          </p>
          <p>
            <code>useId</code> takes no arguments and returns a string. The string
            stays for the life of this component, and a second copy of the field gets
            a different one, so you do not invent an id and the two labels do not
            collide.
          </p>
        </>
      ),
    },
    {
      id: "uncontrolled",
      label: "Uncontrolled",
      tease: "defaultValue sets the input once. The DOM keeps the text.",
      tryThis: "Type, watch the render mark, then read the value.",
      code: uncontrolledCode.text,
      focus: [6, 7],
      explanation: (
        <>
          <p>
            <code>defaultValue</code> takes the string React writes once, when the
            input mounts. After that the DOM keeps the text. Typing does not call
            setState, so the render mark stays still.
          </p>
          <p>
            Read value looks at <code>ref.current.value</code> and copies it into{" "}
            <code>submitted</code>. The line under the field updates on that click,
            not on the keystroke.
          </p>
          <p>
            Use this when you need the value at submit time and the rest of the screen
            does not care about each character.
          </p>
        </>
      ),
    },
    {
      id: "frozen",
      label: "Value and no onChange",
      tease: "React puts the string back on every render. Typing does not stick.",
      tryThis: "Try to type in the field.",
      code: frozenCode.text,
      focus: [2],
      explanation: (
        <>
          <p>
            <code>value</code> takes the string React writes into the field on every
            render. <code>onChange</code> takes the function React calls with the DOM
            event, which is where the next string gets written into state. This field
            sets <code>value</code> and has no <code>onChange</code>. The input can
            only show that string. A keystroke changes the DOM, then React writes the
            string back.
          </p>
          <p>
            React logs a warning, and this stage repeats the first line of it under
            the field. If a locked field is what you meant, pass <JsApi name="readOnly" n={1} />{" "}
            as well. The warning is about an input that looks editable and is not.
          </p>
        </>
      ),
      repair: {
        code: frozenFixed.text,
        focus: frozenFixed.focus,
        tryThis: "Type in the field. The characters stay, and the count follows.",
        explanation: (
          <>
            <p>
              <code>value</code> takes the string from state. <code>onChange</code>{" "}
              takes the event and writes the next string with <code>setName</code>.
              A keystroke renders, and the input shows what you typed.
            </p>
            <p>
              The broken field had a <code>value</code> and nowhere for the keystroke
              to go. React put the old string back. The change handler is the missing
              half of a controlled input.
            </p>
          </>
        ),
      },
    },
    {
      id: "flip",
      label: "Switch mid-life",
      tease: "The field starts uncontrolled, then a string value takes over.",
      tryThis: "Type something, then press Make it controlled.",
      code: flipCode.text,
      focus: [6],
      explanation: (
        <>
          <p>
            <code>defaultValue</code> takes the string React writes once, on mount.
            The input starts with that and no <code>value</code>. That is
            uncontrolled, so the DOM owns the text and typing does not render.
          </p>
          <p>
            <code>value</code> takes the string React writes on every render, and{" "}
            <code>onChange</code> takes the function that writes the next string.
            Make it controlled calls <code>setName("now controlled")</code>. The next
            render passes a string in <code>value</code>, and the input is controlled
            for the rest of its life. The text you typed is replaced by that state.
            React logs a warning when the switch happens. After that, typing renders,
            because <code>onChange</code> is writing state.
          </p>
          <p>
            Pick one mode when the input mounts. To reset an uncontrolled input,
            change its <code>key</code> so React remounts it.
          </p>
        </>
      ),
    },
  ],
};
