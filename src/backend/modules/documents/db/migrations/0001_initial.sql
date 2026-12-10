CREATE TABLE IF NOT EXISTS schema_migration (
  version INTEGER PRIMARY KEY NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS template (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  category TEXT,
  docx_blob BLOB NOT NULL,
  confirmed_at TEXT NOT NULL,
  UNIQUE(title)
);

CREATE TABLE IF NOT EXISTS merge_field (
  id TEXT PRIMARY KEY NOT NULL,
  template_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  snippet TEXT NOT NULL,
  source_value TEXT,
  body_occurrences INTEGER NOT NULL DEFAULT 0,
  header_occurrences INTEGER NOT NULL DEFAULT 0,
  footer_occurrences INTEGER NOT NULL DEFAULT 0,
  definition_source TEXT NOT NULL CHECK (
    definition_source IN ('accepted_suggestion', 'additional_field')
  ),
  FOREIGN KEY (template_id) REFERENCES template(id) ON DELETE CASCADE
);