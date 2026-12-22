export interface Challenge {
  slug: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  statement: string;
  hints: string[];
  complexity: string | null;
  answer?: { explanation: string; solutionCode: string } | null;
  questionPostedAt: string | null;
  answerPostedAt: string | null;
}

export interface ArchiveResponse {
  total: number;
  limit: number;
  offset: number;
  challenges: Challenge[];
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `Request failed with ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function fetchToday(): Promise<Challenge & { postedToday: boolean }> {
  return getJson("/api/today");
}

export function fetchArchive(limit = 30, offset = 0): Promise<ArchiveResponse> {
  return getJson(`/api/challenges?limit=${limit}&offset=${offset}`);
}

export const difficultyStyles: Record<Challenge["difficulty"], string> = {
  easy: "bg-emerald-100 text-emerald-700",
  medium: "bg-amber-100 text-amber-700",
  hard: "bg-rose-100 text-rose-700",
};