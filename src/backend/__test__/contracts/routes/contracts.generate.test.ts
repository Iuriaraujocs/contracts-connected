import { randomUUID } from 'node:crypto'
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import request from 'supertest'
import { createTestApp } from '../../helpers/create-test-app.js'
import type { Analysis } from '../../../modules/documents/ports/analysis.js'
import {
  closeDb,
  getDb,
  resetDbForTests,
} from '../../../shared/db/connection.js'
import { buildMinimalDocxWithPlainText } from '../../helpers/build-docx.js'
import {
  mergeTagApplicationsMock,
  resetSuperDocRuntimeMock,
} from '../../setup-mocks.js'

function binaryParser(
  res: NodeJS.ReadableStream,
  callback: (err: Error | null, body: Buffer) => void,
) {
  const chunks: Buffer[] = []
  res.on('data', (chunk: Buffer) => chunks.push(chunk))
  res.on('end', () => callback(null, Buffer.concat(chunks)))
}

function templateCount(): number {
  return (
    getDb().prepare('SELECT COUNT(*) AS count FROM template').get() as {
      count: number
    }
  ).count
}

function mergeFieldCount(): number {
  return (
    getDb().prepare('SELECT COUNT(*) AS count FROM merge_field').get() as {
      count: number
    }
  ).count
}

function mergeFieldsJson(): string {
  return JSON.stringify([
    {
      name: 'scope_amount',
      description: 'Contract amount',
      snippet: '$638,000.00',
      sourceValue: null,
      bodyOccurrences: 1,
      headerOccurrences: 0,
      footerOccurrences: 0,
      definitionSource: 'accepted_suggestion',
    },
    {
      name: 'scope_amount_in_words',
      description: 'Amount in words',
      snippet: 'words',
      sourceValue: null,
      bodyOccurrences: 1,
      headerOccurrences: 0,
      footerOccurrences: 0,
      definitionSource: 'accepted_suggestion',
    },
    {
      name: 'buying_company_name',
      description: 'GC name',
      snippet: 'Harborline',
      sourceValue: null,
      bodyOccurrences: 1,
      headerOccurrences: 0,
      footerOccurrences: 0,
      definitionSource: 'accepted_suggestion',
    },
  ])
}

async function confirmTemplate(title: string): Promise<string> {
  const app = createTestApp()
  const buffer = buildMinimalDocxWithPlainText('Generate fixture')
  const res = await request(app)
    .post('/templates')
    .field('title', title)
    .field('mergeFields', mergeFieldsJson())
    .attach('file', buffer, 'fixture.docx')
  expect(res.status).toBe(201)
  return res.body.id as string
}

function validValues(): Record<string, string> {
  return {
    scope_amount: '$638,000.00',
    buying_company_name: 'Harborline Builders Inc.',
  }
}

describe('POST /contracts/:templateId', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-templates-generate-${process.pid}.sqlite`
    resetDbForTests()
    createTestApp()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  beforeEach(() => {
    resetSuperDocRuntimeMock()
  })

  afterEach(() => {
    resetSuperDocRuntimeMock()
  })

  it('rejects provider in the JSON body with validation_error', async () => {
    const templateId = await confirmTemplate(`Gen provider ${Date.now()}`)
    const analysis: Analysis = { analyze: vi.fn(), suggestField: vi.fn() }
    const app = createTestApp({ analysis })

    const res = await request(app)
      .post(`/contracts/${templateId}`)
      .send({ provider: 'demo', values: validValues() })

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
    expect(analysis.analyze).not.toHaveBeenCalled()
  })

  it('returns a docx without calling Analysis', async () => {
    const templateId = await confirmTemplate(`Gen happy ${Date.now()}`)
    const analysis: Analysis = { analyze: vi.fn(), suggestField: vi.fn() }
    const app = createTestApp({ analysis })

    const res = await request(app)
      .post(`/contracts/${templateId}`)
      .send({ values: validValues() })
      .buffer(true)
      .parse(binaryParser)

    expect(res.status).toBe(200)
    expect(res.header['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    )
    expect(res.header['content-disposition']).toContain('.docx')
    expect((res.body as Buffer).subarray(0, 2).toString()).toBe('PK')
    expect(analysis.analyze).not.toHaveBeenCalled()
  })

  it('returns empty_field when a required value is missing', async () => {
    const templateId = await confirmTemplate(`Gen empty ${Date.now()}`)
    const app = createTestApp()

    const res = await request(app)
      .post(`/contracts/${templateId}`)
      .send({
        values: {
          scope_amount: '$638,000.00',
        },
      })

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('empty_field')
    expect(res.header['content-type']).not.toContain(
      'wordprocessingml.document',
    )
  })

  it('derives scope_amount_in_words through the mocked SuperDoc pipeline', async () => {
    const templateId = await confirmTemplate(`Gen words ${Date.now()}`)
    const app = createTestApp()

    const res = await request(app)
      .post(`/contracts/${templateId}`)
      .send({ values: validValues() })

    expect(res.status).toBe(200)
    expect(mergeTagApplicationsMock).toContainEqual({
      tag: 'scope_amount_in_words',
      value: 'Six Hundred Thirty-Eight Thousand and 00/100 Dollars',
    })
  })

  it('keeps sqlite template and merge_field counts unchanged', async () => {
    const templateId = await confirmTemplate(`Gen counts ${Date.now()}`)
    const templatesBefore = templateCount()
    const fieldsBefore = mergeFieldCount()
    const app = createTestApp()

    const res = await request(app)
      .post(`/contracts/${templateId}`)
      .send({ values: validValues() })

    expect(res.status).toBe(200)
    expect(templateCount()).toBe(templatesBefore)
    expect(mergeFieldCount()).toBe(fieldsBefore)
  })

  it('does not rewrite the stored template blob on success', async () => {
    const templateId = await confirmTemplate(`Gen blob ${Date.now()}`)
    const beforeRow = getDb()
      .prepare('SELECT docx_blob AS docxBlob FROM template WHERE id = ?')
      .get(templateId) as { docxBlob: Buffer }
    const app = createTestApp()

    const res = await request(app)
      .post(`/contracts/${templateId}`)
      .send({ values: validValues() })

    expect(res.status).toBe(200)
    const afterRow = getDb()
      .prepare('SELECT docx_blob AS docxBlob FROM template WHERE id = ?')
      .get(templateId) as { docxBlob: Buffer }
    expect(Buffer.compare(afterRow.docxBlob, beforeRow.docxBlob)).toBe(0)
  })

  it('returns not_found for an unknown template id', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post(`/contracts/${randomUUID()}`)
      .send({ values: validValues() })

    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('not_found')
  })

  it('rejects unknown values keys with validation_error', async () => {
    const templateId = await confirmTemplate(`Gen extra ${Date.now()}`)
    const app = createTestApp()

    const res = await request(app)
      .post(`/contracts/${templateId}`)
      .send({
        values: {
          ...validValues(),
          unexpected_field: 'noop',
        },
      })

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
  })
})
