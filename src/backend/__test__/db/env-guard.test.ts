import { describe, expect, it, vi, afterEach } from 'vitest'
import { enforceTestEnvGuard, isForbiddenTestSqlitePath } from '../../shared/db/env-guard.js'

describe('env-guard', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    delete process.env.APP_ENV
    delete process.env.SQLITE_PATH
  })

  it('flags development volume paths when APP_ENV=test', () => {
    expect(isForbiddenTestSqlitePath('/data/app.sqlite')).toBe(true)
    expect(isForbiddenTestSqlitePath('/data/other.sqlite')).toBe(true)
    expect(isForbiddenTestSqlitePath('/tmp/suite.sqlite')).toBe(false)
  })

  it('exits before opening SQLite on forbidden test path', () => {
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('exit')
    }) as never)
    const stderrSpy = vi
      .spyOn(process.stderr, 'write')
      .mockImplementation(() => true)

    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = '/data/app.sqlite'

    expect(() => enforceTestEnvGuard()).toThrow('exit')
    expect(exitSpy).toHaveBeenCalledWith(1)
    expect(stderrSpy).toHaveBeenCalled()
  })
})
