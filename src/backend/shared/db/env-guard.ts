export function isForbiddenTestSqlitePath(sqlitePath: string): boolean {
  if (sqlitePath === '/data/app.sqlite') {
    return true
  }
  if (sqlitePath.startsWith('/data/')) {
    return true
  }
  return false
}

export function enforceTestEnvGuard(): void {
  if (process.env.APP_ENV !== 'test') {
    return
  }
  const sqlitePath = process.env.SQLITE_PATH ?? ''
  if (isForbiddenTestSqlitePath(sqlitePath)) {
    process.stderr.write(
      `Refusing to start with APP_ENV=test and forbidden SQLite path "${sqlitePath}". Use a path under /tmp for tests.\n`,
    )
    process.exit(1)
  }
}
