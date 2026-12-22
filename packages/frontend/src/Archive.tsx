import { useEffect, useState } from "react";
import { fetchArchive, type ArchiveResponse } from "./api";
import { ChallengeCard } from "./ChallengeCard";

export function Archive() {
  const [data, setData] = useState<ArchiveResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchArchive()
      .then(setData)
      .catch((err: Error) => setError(err.message));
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

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <h2 className="text-2xl font-bold text-slate-900">Archive</h2>
        {error && <p className="rounded-lg bg-rose-50 p-4 text-rose-700">Could not load the archive: {error}</p>}
        {!error && !data && <p className="text-slate-500">Loading the archive…</p>}
        {data && data.challenges.length === 0 && (
          <p className="rounded-lg bg-amber-50 p-4 text-amber-700">No challenges posted yet.</p>
        )}
        {data?.challenges.map((challenge) => (
          <ChallengeCard
            key={challenge.slug}
            challenge={challenge}
            showAnswer={challenge.answerPostedAt !== null}
          />
        ))}
        {data && (
          <p className="text-center text-sm text-slate-400">
            Showing {data.challenges.length} of {data.total} challenges
          </p>
        )}
      </main>
    </div>
  );
}