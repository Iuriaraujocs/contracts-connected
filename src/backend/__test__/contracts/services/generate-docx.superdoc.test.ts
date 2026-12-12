import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { closeDb, getDb, resetDbForTests } from '../../../shared/db/connection.js'
import { runMigrations } from '../../../shared/db/migrate.js'
import { buildDocxWithTaggedControls } from '../../helpers/build-docx-with-content-controls.js'
import { TemplateRepository } from '../../../modules/documents/repositories/template.repository.js'
import { GenerateDocxService } from '../../../modules/contracts/services/generate-docx.service.js'
import { SuperDocEngine } from '../../../modules/documents/infrastructure/superdoc-engine.js'

const integrationTimeoutMs = 120_000

describe('GenerateDocxService with real SuperDoc', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-generate-superdoc-${process.pid}.sqlite`
    resetDbForTests()
    runMigrations()
  })

  afterAll(async () => {
    closeDb()
    resetDbForTests()
  })

  it(
    'replaces tagged controls in body and header while keeping locked clause text',
    async () => {
      const lockedClause = 'LOCKED_CLAUSE_SHALL_NOT_CHANGE'
      const tag = 'project_name'
      const templateId = randomUUID()
      const docx = buildDocxWithTaggedControls({
        tag,
        placeholder: 'PLACEHOLDER_NAME',
        lockedClauseText: lockedClause,
      })

      getDb()
        .prepare(
          `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
         VALUES (?, ?, NULL, ?, ?)`,
        )
        .run(templateId, 'SuperDoc Tagged', docx, '2026-01-01T00:00:00.000Z')
      getDb()
        .prepare(
          `INSERT INTO merge_field (
          id, template_id, name, description, snippet, source_value,
          body_occurrences, header_occurrences, footer_occurrences, definition_source
        ) VALUES (?, ?, ?, ?, ?, NULL, 1, 1, 0, ?)`,
        )
        .run(
          randomUUID(),
          templateId,
          tag,
          'Project',
          'PLACEHOLDER_NAME',
          'accepted_suggestion',
        )

      const engine = new SuperDocEngine()
      const service = new GenerateDocxService(
        new TemplateRepository(getDb()),
        engine,
      )
      const outcome = await service.generate(templateId, {
        values: { project_name: 'Bayside Logistics Hub' },
      })

      const text = await engine.extractPlainText(outcome.buffer)
      expect(text).toContain('Bayside Logistics Hub')
      expect(text).toContain(lockedClause)
    },
    integrationTimeoutMs,
  )
})