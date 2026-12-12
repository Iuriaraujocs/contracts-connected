import { unlinkSync, existsSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { closeDb, getDb, resetDbForTests } from '../../shared/db/connection.js'
import { runMigrations } from '../../shared/db/migrate.js'

const dbPath = `/tmp/vitest-migrate-${process.pid}.sqlite`

describe('sqlite migrations', () => {
  beforeEach(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = dbPath
    resetDbForTests()
    if (existsSync(dbPath)) {
      unlinkSync(dbPath)
    }
  })

  afterEach(() => {
    closeDb()
    resetDbForTests()
    if (existsSync(dbPath)) {
      unlinkSync(dbPath)
    }
  })

  it('applies initial schema on a fresh database', () => {
    runMigrations()
    const db = getDb()
    const tables = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name",
      )
      .all() as { name: string }[]
    const names = tables.map((t) => t.name)
    expect(names).toContain('schema_migration')
    expect(names).toContain('template')
    expect(names).toContain('merge_field')

    const templates = db
      .prepare('SELECT COUNT(*) AS n FROM template')
      .get() as {
      n: number
    }
    expect(templates.n).toBe(0)

    const versions = db
      .prepare('SELECT version FROM schema_migration')
      .all() as { version: number }[]
    expect(versions.map((v) => v.version)).toContain(1)
  })

  it('is idempotent on a second run', () => {
    runMigrations()
    runMigrations()
    const db = getDb()
    const versions = db
      .prepare('SELECT version FROM schema_migration')
      .all() as { version: number }[]
    expect(versions.filter((v) => v.version === 1)).toHaveLength(1)
  })
})
