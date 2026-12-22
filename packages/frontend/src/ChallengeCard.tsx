import type { Challenge } from "./api";
import { difficultyStyles } from "./api";

interface Props {
  challenge: Challenge;
  showAnswer: boolean;
}

export function ChallengeCard({ challenge, showAnswer }: Props) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold text-slate-900">{challenge.title}</h2>
        <span className={`rounded-full px-3 py-0.5 text-xs font-medium uppercase ${difficultyStyles[challenge.difficulty]}`}>
          {challenge.difficulty}
        </span>
        <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-600">
          {challenge.topic}
        </span>
      </header>

      <p className="mt-4 whitespace-pre-wrap text-slate-700">{challenge.statement}</p>

      {challenge.hints.length > 0 && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-500">💡 Hints</h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-600">
            {challenge.hints.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ol>
        </div>
      )}

      {challenge.answer && showAnswer ? (
        <div className="mt-6 space-y-4">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <h3 className="text-sm font-semibold text-emerald-700">✅ Answer</h3>
            <p className="mt-2 text-sm text-emerald-900">{challenge.answer.explanation}</p>
            {challenge.complexity && (
              <p className="mt-2 text-xs font-medium text-emerald-600">Complexity: {challenge.complexity}</p>
            )}
          </div>
          <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
            <code>{challenge.answer.solutionCode}</code>
          </pre>
        </div>
      ) : (
        challenge.questionPostedAt && !challenge.answerPostedAt && (
          <p className="mt-4 text-sm text-slate-400">⏰ The answer will be released tomorrow.</p>
        )
      )}
    </article>
  );
}