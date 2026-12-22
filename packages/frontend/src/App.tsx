import { useEffect, useState } from "react";
import { fetchToday, type Challenge } from "./api";
import { ChallengeCard } from "./ChallengeCard";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "empty" }
  | { kind: "ready"; challenge: Challenge & { postedToday: boolean } };

export function App() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    fetchToday()
      .then((challenge) => setState({ kind: "ready", challenge }))
      .catch((err: Error) => {
        if (/No challenge posted yet/i.test(err.message)) setState({ kind: "empty" });
        else setState({ kind: "error", message: err.message });
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <h1 className="text-lg font-bold text-slate-900">🧩 Daily Coding Challenge</h1>
          <nav className="flex gap-4 text-sm font-medium text-slate-600">
            <a href="/" className="hover:text-slate-900">Today</a>
            <a href="/archive" className="hover:text-slate-900">Archive</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {state.kind === "loading" && <p className="text-slate-500">Loading today&apos;s challenge…</p>}
        {state.kind === "error" && (
          <p className="rounded-lg bg-rose-50 p-4 text-rose-700">Could not load the challenge: {state.message}</p>
        )}
        {state.kind === "empty" && (
          <p className="rounded-lg bg-amber-50 p-4 text-amber-700">
            No challenge has been posted yet. The bot posts the first question at 9:00 — or trigger it manually with{" "}
            <code className="rounded bg-amber-100 px-1">POST /api/schedule/next</code>.
          </p>
        )}
        {state.kind === "ready" && (
          <>
            <p className="mb-4 text-sm text-slate-500">
              {state.challenge.postedToday ? "Posted today" : "Posted earlier"} ·{" "}
              {new Date(state.challenge.questionPostedAt ?? "").toLocaleDateString()}
            </p>
            <ChallengeCard challenge={state.challenge} showAnswer />
          </>
        )}
      </main>
    </div>
  );
}