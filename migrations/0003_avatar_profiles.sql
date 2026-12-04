-- FABOLOUS human avatar identity and monotonic development counters.
-- Additive migration; apply only to Preview before enabling the avatar experience.
CREATE TABLE IF NOT EXISTS avatar_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  presentation TEXT NOT NULL CHECK (presentation IN ('male', 'female')),
  max_missions_completed INTEGER NOT NULL DEFAULT 0 CHECK (max_missions_completed >= 0),
  max_fitness_missions INTEGER NOT NULL DEFAULT 0 CHECK (max_fitness_missions >= 0),
  max_knowledge_missions INTEGER NOT NULL DEFAULT 0 CHECK (max_knowledge_missions >= 0),
  max_discipline_missions INTEGER NOT NULL DEFAULT 0 CHECK (max_discipline_missions >= 0),
  max_wellbeing_missions INTEGER NOT NULL DEFAULT 0 CHECK (max_wellbeing_missions >= 0),
  max_leadership_missions INTEGER NOT NULL DEFAULT 0 CHECK (max_leadership_missions >= 0),
  max_relationship_missions INTEGER NOT NULL DEFAULT 0 CHECK (max_relationship_missions >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
