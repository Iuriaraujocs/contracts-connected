import { randomUUID } from 'node:crypto'
import { unzipSync } from 'fflate'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  closeDb,
  getDb,
  resetDbForTests,
} from '../../../shared/db/connection.js'
import { runMigrations } from '../../../shared/db/migrate.js'
import { buildDocxWithPlainOccurrences } from '../../helpers/build-docx-plain-occurrences.js'
import { buildDocxWithTaggedControls } from '../../helpers/build-docx-with-content-controls.js'
import { TemplateRepository } from '../../../modules/documents/repositories/template.repository.js'
import { GenerateDocxService } from '../../../modules/contracts/services/generate-docx.service.js'
import { FileUnreadableError } from '../../../shared/errors.js'
import { SuperDocEngine } from '../../../modules/documents/infrastructure/superdoc-engine.js'

const integrationTimeoutMs = 120_000

function readDocxPart(buffer: Buffer, part: string): string {
  const archive = unzipSync(new Uint8Array(buffer))
  const bytes = archive[part]
  if (!bytes) {
    throw new Error(`Missing ${part}`)
  }
  return new TextDecoder().decode(bytes)
}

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

  it(
    'replaces plain snippet matches in body and header without tags',
    async () => {
      const lockedClause = 'LOCKED_CLAUSE_SHALL_NOT_CHANGE'
      const snippet = 'PLACEHOLDER_NAME'
      const templateId = randomUUID()
      const originalBlob = buildDocxWithPlainOccurrences({
        snippet,
        lockedClauseText: lockedClause,
      })

      getDb()
        .prepare(
          `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
         VALUES (?, ?, NULL, ?, ?)`,
        )
        .run(
          templateId,
          'Plain Occurrences',
          originalBlob,
          '2026-01-01T00:00:00.000Z',
        )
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
          'project_name',
          'Project',
          snippet,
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

      const bodyXml = readDocxPart(outcome.buffer, 'word/document.xml')
      const headerXml = readDocxPart(outcome.buffer, 'word/header1.xml')
      expect(bodyXml).toContain('Bayside Logistics Hub')
      expect(bodyXml).toContain(lockedClause)
      expect(headerXml).toContain('Bayside Logistics Hub')
      expect(headerXml).not.toContain(`header-${snippet}`)

      const stored = getDb()
        .prepare('SELECT docx_blob AS docxBlob FROM template WHERE id = ?')
        .get(templateId) as { docxBlob: Buffer }
      expect(Buffer.compare(stored.docxBlob, originalBlob)).toBe(0)
    },
    integrationTimeoutMs,
  )

  it(
    'fails when snippet occurrence counts do not match the template',
    async () => {
      const snippet = 'PLACEHOLDER_NAME'
      const templateId = randomUUID()
      const docx = buildDocxWithPlainOccurrences({
        snippet,
        lockedClauseText: 'LOCKED',
      })

      getDb()
        .prepare(
          `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
         VALUES (?, ?, NULL, ?, ?)`,
        )
        .run(templateId, 'Mismatch', docx, '2026-01-01T00:00:00.000Z')
      getDb()
        .prepare(
          `INSERT INTO merge_field (
          id, template_id, name, description, snippet, source_value,
          body_occurrences, header_occurrences, footer_occurrences, definition_source
        ) VALUES (?, ?, ?, ?, ?, NULL, 2, 0, 0, ?)`,
        )
        .run(
          randomUUID(),
          templateId,
          'project_name',
          'Project',
          snippet,
          'accepted_suggestion',
        )

      const engine = new SuperDocEngine()
      const service = new GenerateDocxService(
        new TemplateRepository(getDb()),
        engine,
      )

      await expect(
        service.generate(templateId, {
          values: { project_name: 'Bayside Logistics Hub' },
        }),
      ).rejects.toBeInstanceOf(FileUnreadableError)
    },
    integrationTimeoutMs,
  )
})
