import Database from 'better-sqlite3'

export function getSqlitePath(): string {
  const fromEnv = process.env.SQLITE_PATH
  if (fromEnv && fromEnv.length > 0) {
    return fromEnv
  }
  return '/data/app.sqlite'
}

export class SqliteDatabase {
  private handle: Database.Database | null = null

  open(): Database.Database {
    if (!this.handle) {
      this.handle = new Database(getSqlitePath())
      this.handle.pragma('foreign_keys = ON')
    }
    return this.handle
  }

  close(): void {
    if (this.handle) {
      this.handle.close()
      this.handle = null
    }
  }
}

let boundDatabase: SqliteDatabase | null = null

export function bindSqliteDatabase(database: SqliteDatabase): void {
  boundDatabase = database
}

export function getDb(): Database.Database {
  if (!boundDatabase) {
    boundDatabase = new SqliteDatabase()
  }
  return boundDatabase.open()
}

export function closeDb(): void {
  boundDatabase?.close()
}

/** Test-only: reset singleton so another path can open. */
export function resetDbForTests(): void {
  closeDb()
  boundDatabase = null
}