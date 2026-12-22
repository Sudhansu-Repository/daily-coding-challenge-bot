export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS challenges (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  topic TEXT NOT NULL,
  statement TEXT NOT NULL,
  hints JSONB NOT NULL DEFAULT '[]',
  answer_explanation TEXT,
  solution_code TEXT,
  complexity TEXT,
  question_posted_at TIMESTAMPTZ,
  answer_posted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_challenges_question_posted_at ON challenges (question_posted_at);
`;