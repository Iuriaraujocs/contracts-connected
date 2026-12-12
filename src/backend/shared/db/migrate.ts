import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type Database from 'better-sqlite3'
import { getDb } from './connection.js'

const migrationsDir = join(
  dirname(fileURLToPath(import.meta.url)),
  'migrations',
)

function listMigrationFiles(): string[] {
  return readdirSync(migrationsDir)
    .filter((name) => /^\d{4}_.+\.sql$/.test(name))
    .sort()
}

function appliedVersions(database: Database.Database): Set<number> {
  const row = database
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migration'",
    )
    .get() as { name: string } | undefined
  if (!row) {
    return new Set()
  }
  const versions = database
    .prepare('SELECT version FROM schema_migration')
    .all() as { version: number }[]
  return new Set(versions.map((v) => v.version))
}

export function runMigrations(database: Database.Database = getDb()): void {
  const done = appliedVersions(database)
  const files = listMigrationFiles()

  for (const file of files) {
    const version = Number.parseInt(file.slice(0, 4), 10)
    if (Number.isNaN(version) || done.has(version)) {
      continue
    }
    const sql = readFileSync(join(migrationsDir, file), 'utf8')
    const apply = database.transaction(() => {
      database.exec(sql)
      const exists = database
        .prepare('SELECT version FROM schema_migration WHERE version = ?')
        .get(version)
      if (!exists) {
        database
          .prepare(
            'INSERT INTO schema_migration (version, applied_at) VALUES (?, ?)',
          )
          .run(version, new Date().toISOString())
      }
    })
    apply()
  }
}