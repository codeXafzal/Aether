"use client";
import Structure from "./Structure";
import {pages,lesson} from "./lessons";
import { Binary, Sql } from "./Labs";
import Compare from "./Compare";
import Trace, { type Walkthrough } from "./Trace";
import Sky from "./Sky";
import { useEffect, useState, useRef } from "react";
import {
  Compass,
  Bookmark,
  PanelsTopLeft,
  Search,
  ArrowUp,
  ArrowRight,
  ArrowLeft,
  Plus,
  History,
  Pause,
  Play,
  RotateCcw,
  X,
  Braces,
  Database,
  Network,
  Layers,
  GitFork,
  Trash2,
} from "lucide-react";
type Frame = { nodes: string[]; focus: number; note: string };
type Answer = {
  clarification?: boolean;
  walkthrough?: Walkthrough;
  lab?: "queue" | "stack" | "binary" | "sql" | "compare";
  answer: string;
  title: string;
  kind: string;
  frames: Frame[];
};
type Turn = Answer & {
  mode?: string;
  language?: string;
  question: string;
  error?: boolean;
};
type Thread = { id: number; turns: Turn[] };
const library = [
  ["Compare searches", "Linear vs binary search", "Algorithms"],
  ["Binary search", "How does binary search work?", "Algorithms"],
  ["SQL playground", "What is SQL?", "Databases"],
  ["Functions", "How do functions work?", "Programming"],
  ["Pair sum", "Show me a two sum example", "Algorithms"],
  ["Data structures & algorithms", "How does DSA work?", "Foundations"],
  ["Arrays", "How do arrays work?", "Data structures"],
  ["Linear search", "What is linear search?", "Algorithms"],
  ["SQL joins", "Explain SQL joins", "Databases"],
  ["Python loops", "Python loops", "Programming"],
  ["DNS lookup", "What is DNS?", "Networking"],
  ["Stack", "What is a stack?", "Data structures"],
  ["Queue", "What is a queue?", "Data structures"],
];
const suggestions = [
  ["How does DSA work?", GitFork],
  ["Linear vs binary search", Layers],
  ["What is SQL?", Database],
  ["What is DNS?", Network],
  ["How do functions work?", Braces],
] as const;
function ConceptTree({
  nodes,
  focus,
  pick,
}: {
  nodes: string[];
  focus: number;
  pick: (n: number) => void;
}) {
  function node(i: number) {
    const path =
      i === 0 || i === focus || (focus >= 3 && i === (focus < 5 ? 1 : 2));
    return (
      <button
        className={path ? "branch lit" : "branch"}
        aria-pressed={i === focus}
        onClick={() => pick(i)}
      >
        {nodes[i]}
      </button>
    );
  }
  return (
    <div className="concept">
      {node(0)}
      <div className="fork">
        {[1, 2].map((i) => (
          <div key={i} className="arm">
            {node(i)}
            <div className="leaves">
              {node(2 * i + 1)}
              {node(2 * i + 2)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function Visual({ data, live }: { data: Answer; live: boolean }) {
  const [position, set] = useState(0),
    [playing, run] = useState(false);
  const { kind, frames, title } = data;
  const { nodes, focus, note } = frames[position];
  const end = position === frames.length - 1;
  useEffect(() => {
    if (live && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      run(true);
    else run(false);
  }, [live]);
  useEffect(() => {
    if (!playing || end) return;
    const id = setTimeout(
      () => set((n) => Math.min(frames.length - 1, n + 1)),
      4900,
    );
    return () => clearTimeout(id);
  }, [playing, position, end, frames.length]);
  function jump(i: number) {
    run(false);
    set(i);
  }
  const label = end ? "Replay" : playing ? "Pause" : "Play";
  return (
    <section className="visual" data-example={note} aria-label={title}>
      <div className="top">
        <b>{title}</b>
        <small>{kind === "code" ? "Code trace" : kind}</small>
      </div>
      <div className="stage">
        <div className="sweep" aria-hidden key={position} />
        <div className={kind + " scene"}>
          {kind==="stack" || kind==="queue" ? (
            <div className={kind==="stack"?"pile":"lane"}>
              {nodes.map((n,i)=><div key={i} className={focus===i?"lit":""}><small>{kind==="queue"?(i===0?"Front":i===nodes.length-1?"Rear":""):(i===nodes.length-1?"Top":i===0?"Base":"")}</small><strong>{n}</strong></div>)}
            </div>
          ) : kind === "tree" ? (
            <ConceptTree
              nodes={nodes}
              focus={focus}
              pick={(i) => jump(frames.findIndex((f) => f.focus === i))}
            />
          ) : kind === "table" ? (
            <div className="scroll">
              <table>
                <tbody>
                  {nodes.map((r, i) => (
                    <tr key={i} className={i === focus ? "hot" : ""}>
                      {r
                        .split("|")
                        .map((v, j) =>
                          i ? <td key={j}>{v}</td> : <th key={j}>{v}</th>,
                        )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            nodes.map((n, i) => (
              <div className="piece" key={i}>
                {i > 0 && kind === "flow" && <ArrowRight />}
                <div className={"cell " + (i === focus ? "hot" : "")}>
                  {kind === "code" && <span>{i + 1}</span>}
                  {n}
                </div>
                {kind === "array" && <span>[{i}]</span>}
              </div>
            ))
          )}
        </div>
        <p key={position} aria-live="polite">
          {note}
        </p>
      </div>
      <div className="player">
        <button
          aria-label={label}
          onClick={() => {
            if (end) {
              set(0);
              run(true);
            } else run(!playing);
          }}
        >
          {end ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          {label}
        </button>

        <div className="arrows">
          <button
            aria-label="Previous frame"
            disabled={position === 0}
            onClick={() => jump(position - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next frame"
            className="accent"
            disabled={end}
            onClick={() => jump(position + 1)}
          >
            Next <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
export default function Page() {
  const [mode, setMode] = useState("Auto"),
    [language, setLanguage] = useState("Auto");
  const [chat, C] = useState<Thread>({ id: 0, turns: [] }),
    [saved, H] = useState<Thread[]>([]),
    [text, T] = useState(""),
    [pending, B] = useState(""),
    [active, A] = useState(-1);
  const [panel, show] = useState("Explore"),
    [filter, query] = useState(""),
    [pins, save] = useState<Turn[]>([]),
    [warning, warn] = useState("");
  const browse = useRef<HTMLDialogElement>(null);
  function launch(name: string) {
    show(name);
    query("");
    browse.current?.showModal();
  }
  function toggle(t: Turn) {
    const list = pins.some((p) => p.question === t.question)
      ? pins.filter((p) => p.question !== t.question)
      : [t, ...pins];
    try {
      localStorage.setItem("aether-pins", JSON.stringify(list));
      save(list);
    } catch {
      warn("Browser storage is full. This answer could not be saved.");
    }
  }
  const menu = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLTextAreaElement>(null),
    last = useRef<HTMLElement>(null);
  const empty = !chat.turns.length && !pending;
  useEffect(() => {
    try {
      const x = JSON.parse(localStorage.getItem("aether-chat-1") || "[]");
      if (Array.isArray(x))
        H(x.filter((v) => Array.isArray(v?.turns) && v.turns.length > 0));
      const pins = JSON.parse(localStorage.getItem("aether-pins") || "[]");
      if (Array.isArray(pins))
        save(pins.filter((p) => p?.question && p?.frames?.length));
    } catch {}
  }, []);
  useEffect(() => {
    if (!empty)
      last.current?.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [pending, chat]);
  function persist(x: Thread[]) {
    H(x);
    try {
      localStorage.setItem("aether-chat-1", JSON.stringify(x));
    } catch {
      warn("History could not be stored in this browser.");
    }
  }
  function open(x: Thread = { id: 0, turns: [] }) {
    C(x);
    setMode("Auto");
    setLanguage("Auto");
    A(-1);
    T("");
    menu.current?.close();
    if (!x.turns.length) window.scrollTo(0, 0);
    input.current?.focus({ preventScroll: true });
  }
  async function send(question: string, task = "Auto", lang = "Auto") {
    if (question.length > 12000) {
      warn("Please shorten your question to 12,000 characters.");
      return;
    }

    question = question.trimEnd();
    if (!question || pending) return;
    warn("");
    B(question);
    T("");
    A(-1);
    let result: Turn;
    try {
      const history = chat.turns
        .flatMap(
          ({ question, answer, frames, walkthrough, clarification }, index) => {
            if (!frames.length && !clarification) return [];
            const current = document.querySelector<HTMLElement>(
              'article[data-turn="' + index + '"] [data-example]',
            )?.dataset.example;
            return [
              {
                question,
                answer,
                source: walkthrough?.source,
                example: (current || frames.at(-1)?.note)?.slice(0, 600),
              },
            ];
          },
        )
        .slice(-3)
        .reverse()
        .map((h, i) => ({
          ...h,
          question: h.question.slice(0, i ? 800 : 12000),
          source: i ? undefined : h.source,
        }))
        .reverse();
      const r = pages ? Response.json(lesson(question)) : await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history, mode: task, language: lang }),
      });
      const data = await r.json();
      if (!r.ok)
        throw Error(
          typeof data.detail === "string"
            ? data.detail
            : "Try a shorter question.",
        );
      result = { ...data, question, mode: task, language: lang };
    } catch (e) {
      result = {
        answer: e instanceof Error ? e.message : "Check the connection.",
        frames: [],
        title: "",
        kind: "",
        question,
        error: true,
        mode: task,
        language: lang,
      };
    }
    const thread = {
      id: chat.id || Date.now(),
      turns: [...chat.turns, result],
    };
    C(thread);
    A(thread.turns.length - 1);
    B("");
    persist([thread, ...saved.filter((x) => x.id !== thread.id)].slice(0, 12));
    input.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <Sky />
      <div className="constellations" aria-hidden>
        {["left", "right"].map((side) => (
          <div key={side} className={"orbit " + side}>
            <svg viewBox="0 0 260 165">
              <path d="M0 83 H58 Q75 83 75 66 V47 Q75 34 90 34 H168 Q183 34 183 49 V95 Q183 110 198 110 H258" />
              <path d="M0 99 H72 Q89 99 89 82 V61 Q89 50 101 50 H155 Q167 50 167 62 V111 Q167 126 183 126 H258" />
            </svg>
            <span>{side === "left" ? "< />" : "{ }"}</span>
            <span>{side === "left" ? "01" : "[ ]"}</span>
          </div>
        ))}
      </div>
      <header>
        <strong>
          <img alt="" src={process.env.NEXT_PUBLIC_PATH+"/mark.svg"} />
          Aether <small className="version">{pages?"GitHub Pages":"Studio"}</small>
        </strong>
        <nav aria-label="Learning tools">
          {["Explore", "Playgrounds", "Saved"].map((name, i) => (
            <button
              key={name}
              disabled={!!pending}
              onClick={() => launch(name)}
            >
              {i === 0 ? (
                <Compass />
              ) : i === 1 ? (
                <PanelsTopLeft />
              ) : (
                <Bookmark />
              )}
              {name}
              {i === 2 && pins.length > 0 && <small>{pins.length}</small>}
            </button>
          ))}
        </nav>
        <button disabled={!!pending} onClick={() => menu.current?.showModal()}>
          <History />
          History
        </button>
        <button className="accent" disabled={!!pending} onClick={() => open()}>
          <Plus />
          New chat
        </button>
      </header>
      {warning && <p role="alert">{warning}</p>}
      <main className={empty ? "start" : "thread"}>
        {empty ? (
          <>
            <div className="intro">
              <div className="badge">
                <i /> Visual IT tutor
              </div>
              <h1>
                What do you want
                <br />
                to <em>understand?</em>
              </h1>
              <p>
                {" "}{pages?"Choose from 13 interactive lessons. Custom AI questions run in the local app.":"Explore a concept, trace code or solve a programming problem."}
              </p>
            </div>
          </>
        ) : null}
        {chat.turns.map((t, i) => (
          <article
            data-turn={i}
            key={chat.id + "-" + i}
            ref={!pending && i === chat.turns.length - 1 ? last : null}
          >
            <div className="question">{t.question}</div>
            <b className="brand">
              <img alt="" src={process.env.NEXT_PUBLIC_PATH+"/mark.svg"} />
              Aether
              {t.frames.length > 0 && (
                <button
                  className="pin"
                  disabled={!!pending}
                  aria-pressed={pins.some((p) => p.question === t.question)}
                  onClick={() => toggle(t)}
                >
                  <Bookmark />
                  {pins.some((p) => p.question === t.question)
                    ? "Saved answer"
                    : "Save answer"}
                </button>
              )}
            </b>
            <p className="answer">{t.answer}</p>
            {t.error && (
              <button
                disabled={!!pending}
                onClick={() => send(t.question, t.mode, t.language)}
              >
                Retry
              </button>
            )}
            {t.lab==="queue" || t.lab==="stack" || (t.kind==="array" && ["Printer queue","Undo with a stack"].includes(t.title)) ? (
              <Structure queue={t.lab==="queue" || t.title==="Printer queue"} />
            ) : t.walkthrough ? (
              <Trace data={t.walkthrough} live={active === i} />
            ) : t.lab === "compare" ? (
              <Compare live={active === i} />
            ) : t.lab === "binary" ? (
              <Binary live={active === i} />
            ) : t.lab === "sql" ? (
              <Sql />
            ) : (
              t.frames.length > 0 && <Visual data={t} live={active === i} />
            )}
          </article>
        ))}
        {pending && (
          <article ref={last}>
            <div className="question">{pending}</div>
            <div className="loading" role="status">
              <i />
              Thinking…
            </div>
          </article>
        )}
        <div className="dock">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(text, mode, language);
            }}
          >
            {pages ? <div className="edition">13 built-in lessons · <button type="button" disabled={!!pending} onClick={()=>launch("Explore")}>Browse topics</button></div> : <div className="modes">
              <select
                aria-label="Task"
                disabled={!!pending}
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                {["Auto", "Explain code", "Solve problem", "Debug"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <select
                aria-label="Language"
                disabled={!!pending}
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {[
                  "Auto",
                  "Python",
                  "JavaScript",
                  "Java",
                  "C++",
                  "C",
                  "C#",
                  "TypeScript",
                  "Go",
                  "Rust",
                  "SQL",
                  "Kotlin",
                  "PHP",
                  "Ruby",
                  "Swift",
                ].map((v) => (
                  <option key={v} value={v}>
                    {v === "Auto" ? "Detect language" : v}
                  </option>
                ))}
              </select>
              <small>
                {text.length
                  ? text.length.toLocaleString("en-US") + " / 12,000"
                  : mode === "Auto"
                    ? "Shift + Enter for a new line"
                    : "Ctrl + Enter to send"}
              </small>
            </div>}
            <textarea
              ref={input}
              aria-label="Ask Aether"
              rows={1}
              onPaste={(e) => {
                const el = e.currentTarget;
                const next =
                  text.length -
                  (el.selectionEnd - el.selectionStart) +
                  e.clipboardData.getData("text").length;
                if (next > 12000) {
                  e.preventDefault();
                  warn(
                    "Paste exceeds 12,000 characters. Split the question or shorten the code.",
                  );
                }
              }}
              maxLength={12000}
              placeholder={pages?"Find a lesson, e.g. queue or SQL":
                empty
                  ? "Ask a question or paste code or a problem…"
                  : "Ask a follow-up or try another IT topic…"
              }
              value={text}
              onChange={(e) => {
                warn("");
                T(e.target.value);
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  (mode === "Auto" || e.ctrlKey || e.metaKey) &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  send(text, mode, language);
                }
              }}
            />
            <button
              aria-label="Send"
              disabled={!text.trim() || !!pending}
              className="accent"
            >
              <ArrowUp />
            </button>
          </form>
        </div>
        {empty && (
          <div className="ideas">
            {suggestions.map(([s, Icon]) => (
              <button key={s} onClick={() => send(s)}>
                <Icon />
                {s}
              </button>
            ))}
          </div>
        )}
      </main>
      <dialog ref={browse} aria-label={panel} className="browse">
        <div className="top">
          <b>{panel}</b>
          <button aria-label="Close" onClick={() => browse.current?.close()}>
            <X />
          </button>
        </div>
        {panel === "Saved" ? (
          <>
            <p>Saved answers stay in this browser until you remove them.</p>
            {!pins.length && (
              <p>Use “Save answer” in a chat to keep an explanation here.</p>
            )}
            {pins.map((t) => (
              <div className="row" key={t.question}>
                <button
                  onClick={() => {
                    browse.current?.close();
                    open({ id: 0, turns: [t] });
                  }}
                >
                  {t.question.slice(0, 120)}
                </button>
                <button
                  aria-label="Remove saved answer"
                  onClick={() => toggle(t)}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </>
        ) : (
          <>
            {panel === "Explore" ? (
              <label className="find">
                <Search />
                <input
                  maxLength={600}
                  aria-label="Filter topics"
                  placeholder="Find a topic…"
                  value={filter}
                  onChange={(e) => query(e.target.value)}
                />
              </label>
            ) : (
              <p>Run a query, compare searches or try stack and queue operations.</p>
            )}
            <div className="catalog">
              {(panel==="Explore"?library:[...library.slice(0,3),...library.slice(-2)])
                .slice(0, panel === "Explore" ? library.length : 5)
                .filter((row) =>
                  row
                    .join(" ")
                    .toLowerCase()
                    .includes(filter.toLowerCase().trim()),
                )
                .map(([title, q, group]) => (
                  <button
                    key={title}
                    onClick={() => {
                      browse.current?.close();
                      send(q);
                    }}
                  >
                    <span>
                      <small>{group}</small>
                      {title}
                    </span>
                    <ArrowRight />
                  </button>
                ))}
            </div>
            {panel === "Explore" && filter.trim() && (
              <button
                className="accent"
                onClick={() => {
                  browse.current?.close();
                  send(filter);
                }}
              >
                Ask about this topic <ArrowRight />
              </button>
            )}
          </>
        )}
      </dialog>
      <dialog ref={menu}>
        <div className="top">
          <b>Chat history</b>
          <button aria-label="Close" onClick={() => menu.current?.close()}>
            <X />
          </button>
        </div>
        <p>Saved in this browser only.</p>
        {!saved.length && <p>No chats yet.</p>}
        {saved.map((s) => (
          <div key={s.id} className="row">
            <button onClick={() => open(s)}>
              {s.turns[0].question.slice(0, 120)}
            </button>
            <button
              aria-label="Delete chat"
              onClick={() => {
                persist(saved.filter((x) => x.id !== s.id));
                if (chat.id === s.id) open();
              }}
            >
              <Trash2 />
            </button>
          </div>
        ))}
      </dialog>
    </>
  );
}
