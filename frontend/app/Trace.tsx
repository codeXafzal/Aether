"use client";
import { useState, useRef, useEffect } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Copy,
  Check,
  Code2,
} from "lucide-react";

export type Walkthrough = {
  title: string;
  language: string;
  source: string;
  sample: string;
  outcome: string;
  reason: string;
  time?: string;
  space?: string;
  edge?: string;
  authored?: boolean;
  frames: { line: number; note: string; state: string }[];
};

export default function Trace({
  data: d,
  live,
}: {
  data: Walkthrough;
  live: boolean;
}) {
  const [at, seek] = useState(0),
    [playing, play] = useState(false),
    [copied, copy] = useState("Copy code");
  const code = useRef<HTMLDivElement>(null);
  const frame = d.frames[at],
    end = at === d.frames.length - 1;
  function jump(n: number) {
    play(false);
    seek(n);
  }
  useEffect(() => {
    if (!live) play(false);
  }, [live]);
  useEffect(() => {
    if (!playing || end) return;
    const id = setTimeout(() => seek(at + 1), 4250);
    return () => clearTimeout(id);
  }, [playing, end, at]);
  useEffect(() => {
    const box = code.current,
      el = box?.children[frame.line - 1] as HTMLElement | undefined;
    if (
      box &&
      el &&
      (el.offsetTop < box.scrollTop ||
        el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight)
    )
      box.scrollTop = el.offsetTop - box.clientHeight / 3;
  }, [frame]);
  async function duplicate() {
    try {
      await navigator.clipboard.writeText(d.source);
      copy("Copied");
    } catch {
      copy("Select code to copy");
    }
    setTimeout(() => copy("Copy code"), 2000);
  }
  return (
    <section
      className="visual trace"
      data-example={(
        "Line " +
        frame.line +
        ": " +
        frame.note +
        " " +
        frame.state
      ).slice(0, 600)}
      aria-label={d.title}
    >
      <div className="top">
        <b>
          <Code2 />
          {d.title}
        </b>
        <small>{d.language}</small>
      </div>
      <div className="sample">
        <b>Example</b> {d.sample}
      </div>
      <div className="paper">
        <div className="sourcebox">
          <div className="cap">
            <span>
              {d.authored ? "Walkthrough" : "AI walkthrough · illustrative"}
            </span>
            <button onClick={duplicate}>
              {copied === "Copied" ? <Check /> : <Copy />}
              {copied}
            </button>
          </div>
          <div
            className="listing"
            ref={code}
            tabIndex={0}
            aria-label="Source code"
          >
            {d.source.split("\n").map((line, i) => (
              <div key={i} aria-current={i + 1 === frame.line}>
                <span>{i + 1}</span>
                <code>{line || " "}</code>
              </div>
            ))}
          </div>
        </div>
        <div className="inspection" aria-live="polite">
          <div key={at}>
            <small>
              Line {frame.line} · {at + 1} of {d.frames.length}
            </small>
            <p>{frame.note}</p>
            <code>{frame.state}</code>
          </div>
        </div>
      </div>
      <div className="player">
        <button
          onClick={() => {
            if (end) {
              seek(0);
              play(true);
            } else play(!playing);
          }}
        >
          {end ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          {end ? "Replay" : playing ? "Pause" : "Play"}
        </button>
        <div className="arrows">
          <button
            aria-label="Previous frame"
            disabled={!at}
            onClick={() => jump(at - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="accent"
            aria-label="Next frame"
            disabled={end}
            onClick={() => jump(at + 1)}
          >
            Next
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="outcome">
        <b>Expected result</b>
        <code>{d.outcome}</code>
      </div>
      <details>
        <summary>Why it works{d.time ? " · Cost and edge cases" : ""}</summary>
        <p>{d.reason}</p>
        {d.time && (
          <p>
            <b>Time</b> {d.time}
          </p>
        )}
        {d.space && (
          <p>
            <b>Extra space</b> {d.space}
          </p>
        )}
        {d.edge && (
          <p>
            <b>Watch for</b> {d.edge}
          </p>
        )}
      </details>
    </section>
  );
}
