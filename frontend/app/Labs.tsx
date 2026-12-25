"use client";
import {pages} from "./lessons";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Check,
  Database,
  Search,
} from "lucide-react";

const numbers = [2, 5, 8, 12, 17, 23, 31];
export function trace(target: number) {
  let low = 0,
    high = numbers.length - 1,
    comparisons = 0;
  const frames: {
    low: number;
    high: number;
    mid: number;
    title: string;
    body: string;
    comparisons: number;
  }[] = [];
  function add(mid: number, title: string, body: string) {
    frames.push({ low, high, mid, title, body, comparisons });
  }
  add(
    -1,
    "Start with the whole list",
    "The values increase from left to right. Low and high are the first and last possible positions. Indexing starts at 0.",
  );
  while (low <= high) {
    const m = Math.floor((low + high) / 2),
      v = numbers[m];
    add(
      m,
      "Find the middle",
      "(" +
        low +
        " + " +
        high +
        ") ÷ 2 = " +
        (low + high) / 2 +
        ". Use index " +
        m +
        " after rounding down. Its value is " +
        v +
        ".",
    );
    comparisons++;
    if (v === target) {
      add(
        m,
        "Found " + target + " at index " + m,
        "The middle value matches. It took " +
          comparisons +
          " comparison" +
          (comparisons === 1 ? "" : "s") +
          ". Halving the range means even 1,000 sorted values need at most 10 comparisons.",
      );
      return frames;
    }
    if (v < target) {
      low = m + 1;
      add(
        -1,
        v + " < " + target + " · Move right",
        "Everything through index " +
          m +
          " is too small. Set low to " +
          m +
          " + 1 = " +
          low +
          ". Keep high at " +
          high +
          ".",
      );
    } else {
      high = m - 1;
      add(
        -1,
        v + " > " + target + " · Move left",
        "Everything from index " +
          m +
          " onward is too large. Set high to " +
          m +
          " − 1 = " +
          high +
          ". Keep low at " +
          low +
          ".",
      );
    }
  }
  add(
    -1,
    target + " is missing",
    "Low (" +
      low +
      ") passed high (" +
      high +
      "). No candidates remain, so the search returns −1 after " +
      comparisons +
      " comparisons.",
  );
  return frames;
}
export function Binary({ live }: { live: boolean }) {
  const [target, T] = useState(17),
    [step, S] = useState(0),
    [playing, P] = useState(false),
    [speed, V] = useState(1);
  const frames = trace(target),
    frame = frames[step],
    last = step === frames.length - 1;
  function move(i: number) {
    P(false);
    S(i);
  }
  function choose(n: number) {
    T(n);
    move(0);
  }
  useEffect(() => {
    if (!live) P(false);
  }, [live]);
  useEffect(() => {
    if (!playing || last) return;
    const timer = setTimeout(() => S(step + 1), 4200 / speed);
    return () => clearTimeout(timer);
  }, [playing, last, step, speed]);
  return (
    <section
      className="visual lab"
      data-example={`Binary search for ${target} in [${numbers.join(", ")}]. low=${frame.low}, high=${frame.high}. ${frame.title}. ${frame.body}`}
    >
      <div className="top">
        <b>
          <Search />
          Binary search
        </b>
        <small>O(log n) time</small>
      </div>
      <div className="stage">
        <div className="target">
          Find <strong>{target}</strong>
          <span>·</span> Pick any number below{" "}
          <button onClick={() => choose(20)} aria-pressed={target === 20}>
            Try missing 20
          </button>
        </div>
        <div className="numbers">
          {numbers.map((n, i) => (
            <button
              key={i}
              aria-label={"Find " + n}
              aria-pressed={n === target}
              className={
                i === frame.mid
                  ? "middle"
                  : i < frame.low || i > frame.high
                    ? "excluded"
                    : ""
              }
              onClick={() => choose(n)}
            >
              <small>
                {i === frame.mid
                  ? "mid"
                  : i === frame.low && i === frame.high
                    ? "L / H"
                    : i === frame.low
                      ? "low"
                      : i === frame.high
                        ? "high"
                        : ""}
              </small>
              <b>{n}</b>
              <span>[{i}]</span>
            </button>
          ))}
        </div>
        <div className="bounds">
          low = {frame.low}　 high = {frame.high}　 mid ={" "}
          {frame.mid < 0 ? "–" : frame.mid}
        </div>
        <div key={step + "-" + target} className="reason" aria-live="polite">
          <b>{frame.title}</b>
          <p>{frame.body}</p>
        </div>
      </div>
      <div className="player">
        <button
          onClick={() => {
            if (last) {
              S(0);
              P(true);
            } else P(!playing);
          }}
        >
          {last ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          {last ? "Replay" : playing ? "Pause" : "Play"}
        </button>
        <button
          title="Change playback speed"
          onClick={() => V(speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1)}
        >
          {speed}×
        </button>
        <span>
          {step + 1} / {frames.length}
        </span>
        <div className="arrows">
          <button
            aria-label="Previous comparison step"
            disabled={!step}
            onClick={() => move(step - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="accent"
            disabled={last}
            onClick={() => move(step + 1)}
          >
            Next <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}

type Result = { rows: [string, number][]; minimum: number; desc: boolean };
const source: [string, number][] = [
  ["Anya", 84],
  ["Ravi", 63],
  ["Zoya", 96],
  ["Sam", 72],
];
export function Sql() {
  const [min, M] = useState(80),
    [desc, D] = useState(true),
    [result, R] = useState<Result | null>(null),
    [busy, B] = useState(false),
    [error, E] = useState("");
  async function run() {
    B(true);
    E("");
    R(null);
    try {
      if(pages){
        R({minimum:min,desc,rows:source.filter(row=>row[1]>=min).sort((a,b)=>desc?b[1]-a[1]:a[1]-b[1])});
        return;
      }
      const res = await fetch("/api/sql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minimum: min, desc }),
      });
      if (!res.ok) throw Error();
      R(await res.json());
    } catch {
      E("Could not run the example. Check that Aether is running.");
    } finally {
      B(false);
    }
  }
  function table(rows: [string, number][], original: boolean) {
    return (
      <div>
        <b>{original ? "students" : "Query result"}</b>
        <table>
          <thead>
            <tr>
              <th>name</th>
              <th>score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, score], i) => (
              <tr
                key={name}
                style={{ animationDelay: i * 85 + "ms" }}
                className={
                  !original ? "returned" : score >= min ? "keep" : "dim"
                }
              >
                <td>{name}</td>
                <td>{score}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p>No scores reach {min}.</p>}
      </div>
    );
  }
  return (
    <section
      className="visual lab"
      data-example={`Students: Anya 84, Ravi 63, Zoya 96, Sam 72. Minimum ${min}, ${desc ? "descending" : "ascending"}. ${result ? JSON.stringify(result.rows) : "Not run yet"}`}
    >
      <div className="top">
        <b>
          <Database />
          SQL playground
        </b>
        <small>{pages?"Simulation":"SQLite"}</small>
      </div>
      <div className="stage sql">
        <div className="tables">
          {table(source, true)}
          <ArrowRight />
          {result ? (
            table(result.rows, false)
          ) : (
            <div className="placeholder">
              Run the query to see which rows match.
            </div>
          )}
        </div>
        <div className="query">
          <code>
            <b>SELECT</b> name, score <b>FROM</b> students
            <br />
            <b>WHERE</b> score &gt;= {min} <b>ORDER BY</b> score{" "}
            {desc ? "DESC" : "ASC"};
          </code>
        </div>
        <p role="status">
          {error ||
            (result
              ? result.rows.length +
                " of 4 rows matched. " +
                (result.rows.length > 1
                  ? desc
                    ? "DESC puts the highest score first."
                    : "ASC puts the lowest matching score first."
                  : "Try a lower minimum to include more students.")
              : "WHERE keeps scores at or above " +
                min +
                ". ORDER BY sorts those rows.")}
        </p>
      </div>
      <div className="sqltools">
        <label>
          Minimum{" "}
          <select
            disabled={busy}
            value={min}
            onChange={(e) => {
              M(+e.target.value);
              R(null);
            }}
          >
            {[60, 70, 80, 90, 100].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <button
          disabled={busy}
          onClick={() => {
            D(!desc);
            R(null);
          }}
        >
          {desc ? "Highest first ↓" : "Lowest first ↑"}
        </button>
        <button disabled={busy} className="accent" onClick={run}>
          {result ? <Check /> : <Play />}
          {busy ? "Running…" : result ? "Run again" : "Run query"}
        </button>
      </div>
    </section>
  );
}
