import Database from 'better-sqlite3'

let db: Database.Database | null = null

export function getSqlitePath(): string {
  const fromEnv = process.env.SQLITE_PATH
  if (fromEnv && fromEnv.length > 0) {
    return fromEnv
  }
  return '/data/app.sqlite'
}

export function getDb(): Database.Database {
  if (db) {
    return db
  }
  const path = getSqlitePath()
  db = new Database(path)
  db.pragma('foreign_keys = ON')
  return db
}

export function closeDb(): void {
  if (db) {
    db.close()
    db = null
  }
}

/** Test-only: reset singleton so another path can open. */
export function resetDbForTests(): void {
  closeDb()
}
