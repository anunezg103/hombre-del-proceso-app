-- Baseline the avatar journey at the moment the user chooses a representation.
-- This ensures existing mission history does not skip the child starting stage.
ALTER TABLE avatar_profiles ADD COLUMN baseline_missions_completed INTEGER NOT NULL DEFAULT 0;
ALTER TABLE avatar_profiles ADD COLUMN baseline_fitness_missions INTEGER NOT NULL DEFAULT 0;
ALTER TABLE avatar_profiles ADD COLUMN baseline_knowledge_missions INTEGER NOT NULL DEFAULT 0;
ALTER TABLE avatar_profiles ADD COLUMN baseline_discipline_missions INTEGER NOT NULL DEFAULT 0;
ALTER TABLE avatar_profiles ADD COLUMN baseline_wellbeing_missions INTEGER NOT NULL DEFAULT 0;
ALTER TABLE avatar_profiles ADD COLUMN baseline_leadership_missions INTEGER NOT NULL DEFAULT 0;
ALTER TABLE avatar_profiles ADD COLUMN baseline_relationship_missions INTEGER NOT NULL DEFAULT 0;
