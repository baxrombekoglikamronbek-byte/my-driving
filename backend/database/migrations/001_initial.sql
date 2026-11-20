CREATE TABLE IF NOT EXISTS driving_schools (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone VARCHAR(32) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'school_admin', 'student')),
  school_id BIGINT REFERENCES driving_schools(id) ON DELETE RESTRICT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK ((role = 'super_admin' AND school_id IS NULL) OR role <> 'super_admin')
);

CREATE TABLE IF NOT EXISTS rule_documents (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  source_url TEXT NOT NULL,
  document_number TEXT,
  version_label TEXT NOT NULL,
  effective_from DATE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS chapters (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  document_id BIGINT NOT NULL REFERENCES rule_documents(id) ON DELETE CASCADE,
  chapter_number INTEGER NOT NULL CHECK (chapter_number > 0),
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  UNIQUE (document_id, chapter_number)
);

CREATE TABLE IF NOT EXISTS rule_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chapter_id BIGINT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  item_number TEXT NOT NULL,
  body TEXT NOT NULL,
  source_url TEXT,
  UNIQUE (chapter_id, item_number)
);

CREATE TABLE IF NOT EXISTS tests (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  test_type TEXT NOT NULL CHECK (test_type IN ('chapter', 'mixed', 'exam')),
  chapter_id BIGINT REFERENCES chapters(id) ON DELETE SET NULL,
  document_id BIGINT REFERENCES rule_documents(id) ON DELETE RESTRICT,
  question_count INTEGER NOT NULL DEFAULT 0 CHECK (question_count >= 0),
  time_limit_seconds INTEGER CHECK (time_limit_seconds IS NULL OR time_limit_seconds > 0),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chapter_id BIGINT NOT NULL REFERENCES chapters(id) ON DELETE RESTRICT,
  rule_item_id BIGINT REFERENCES rule_items(id) ON DELETE SET NULL,
  prompt TEXT NOT NULL,
  explanation TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS question_options (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  question_id BIGINT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  option_key CHAR(1) NOT NULL CHECK (option_key IN ('A', 'B', 'C', 'D')),
  body TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (question_id, option_key)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_correct_option_per_question
  ON question_options (question_id) WHERE is_correct;

CREATE TABLE IF NOT EXISTS test_attempts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  test_id BIGINT NOT NULL REFERENCES tests(id) ON DELETE RESTRICT,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS questions_chapter_status_idx ON questions (chapter_id, status);
CREATE INDEX IF NOT EXISTS attempts_user_created_idx ON test_attempts (user_id, started_at DESC);
