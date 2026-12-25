"use client";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  GitCompare,
} from "lucide-react";
export const values = [2, 5, 8, 12, 17, 23, 31];
export function visits(target: number, binary: boolean) {
  const indices: number[] = [];
  let low = 0,
    high = values.length - 1;
  while (low <= high) {
    const mid = binary ? Math.floor((low + high) / 2) : low;
    indices.push(mid);
    if (values[mid] === target) break;
    if (binary && values[mid] > target) high = mid - 1;
    else low = mid + 1;
  }
  return indices;
}
export default function Compare({ live }: { live: boolean }) {
  const [target, choose] = useState(23),
    [step, set] = useState(0),
    [playing, play] = useState(false);
  const paths = [visits(target, false), visits(target, true)];
  const length = Math.max(...paths.map((p) => p.length));
  const end = step === length;
  useEffect(() => {
    if (!live) play(false);
  }, [live]);
  useEffect(() => {
    if (!playing || end) return;
    const timer = setTimeout(() => set(step + 1), 1150);
    return () => clearTimeout(timer);
  }, [playing, end, step]);
  function move(at: number) {
    play(false);
    set(at);
  }
  const [linear, binary] = paths.map((p) => p.length);
  return (
    <section
      className="visual lab compare"
      data-example={`Search for ${target} in [${values.join(", ")}]. Linear checked indices [${paths[0].slice(0, step)}]. Binary checked indices [${paths[1].slice(0, step)}]. ${end ? "Finished." : "In progress."}`}
    >
      <div className="top">
        <b>
          <GitCompare />
          Compare searches
        </b>
        <small>Sorted array</small>
      </div>
      <div className="stage">
        <div className="targets">
          <b>Find</b>
          {[...values, 20].map((v) => (
            <button
              key={v}
              aria-pressed={target === v}
              onClick={() => {
                choose(v);
                move(0);
              }}
            >
              {v === 20 ? "20 (absent)" : v}
            </button>
          ))}
        </div>
        {paths.map((path, row) => {
          const used = path.slice(0, step);
          const done = step >= path.length;
          const current = used[used.length - 1];
          const found = values[current] === target;
          return (
            <div className="track" key={row}>
              <div className="readout">
                <b>{row ? "Binary" : "Linear"}</b>
                <span>
                  {done
                    ? found
                      ? "Found at index " + current
                      : "Absent"
                    : step
                      ? "Checking " + values[current]
                      : "Ready"}
                </span>
                <b>
                  {used.length} {used.length === 1 ? "check" : "checks"}
                </b>
              </div>
              <div className="slots">
                {values.map((n, i) => (
                  <div
                    key={n}
                    className={
                      current === i
                        ? found
                          ? "hit"
                          : "checking"
                        : used.includes(i)
                          ? "visited"
                          : ""
                    }
                  >
                    {n}
                    <small>
                      {used.includes(i) ? "#" + (used.indexOf(i) + 1) : "·"}
                    </small>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        <p aria-live="polite">
          {end
            ? "One search per method. Linear took " +
              linear +
              (linear === 1
                ? " check and binary took "
                : " checks and binary took ") +
              binary +
              " " +
              (binary === 1 ? "check" : "checks") +
              ". " +
              (linear < binary
                ? "Linear wins here because the target is near the start."
                : linear === binary
                  ? "Both checked the same number of positions."
                  : "Binary skipped positions using the sorted order.")
            : step
              ? "The # labels show the order of checks. A green cell means the target was found."
              : "Pick a target, then press Play. Each check compares one value with the target."}
        </p>
      </div>
      <div className="player">
        <button
          onClick={() => {
            if (end) {
              set(0);
              play(true);
            } else play(!playing);
          }}
        >
          {end ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          {end ? "Replay" : playing ? "Pause" : "Play"}
        </button>
        <div className="arrows">
          <button
            aria-label="Previous check"
            disabled={!step}
            onClick={() => move(step - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="accent"
            disabled={end}
            onClick={() => move(step + 1)}
          >
            Next
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
