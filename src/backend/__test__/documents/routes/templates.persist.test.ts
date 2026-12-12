import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import { createTestApp } from '../../helpers/create-test-app.js'
import { closeDb, getDb, resetDbForTests } from '../../../shared/db/connection.js'
import { buildMinimalDocxWithPlainText } from '../../helpers/build-docx.js'

const repoRoot = fileURLToPath(new URL('../../../../..', import.meta.url))

function templateCount(): number {
  return (
    getDb().prepare('SELECT COUNT(*) AS count FROM template').get() as {
      count: number
    }
  ).count
}

const integrationTimeoutMs = 30_000

function validMergeFields(): string {
  return JSON.stringify([
    {
      name: 'scope_amount',
      description: 'Contract amount',
      snippet: '$10,000',
      sourceValue: null,
      bodyOccurrences: 1,
      headerOccurrences: 0,
      footerOccurrences: 0,
      definitionSource: 'accepted_suggestion',
    },
  ])
}

describe('templates persistence HTTP', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-templates-persist-${process.pid}.sqlite`
    resetDbForTests()
    createTestApp()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  it('POST /templates persists template and returns 201', async () => {
    const buffer = buildMinimalDocxWithPlainText('Persist me')
    const app = createTestApp()

    const res = await request(app)
      .post('/templates')
      .field('title', 'Persist Alpha')
      .field('category', 'Schools')
      .field('mergeFields', validMergeFields())
      .attach('file', buffer, 'sample.docx')

    expect(res.status).toBe(201)
    expect(res.body.id).toBeTruthy()
    expect(res.body.mergeFieldCount).toBe(1)

    const blob = getDb()
      .prepare('SELECT docx_blob FROM template WHERE id = ?')
      .get(res.body.id) as { docx_blob: Buffer } | undefined
    expect(blob?.docx_blob).toBeTruthy()
  })

  it('GET /templates/:id returns merge field detail', async () => {
    const buffer = buildMinimalDocxWithPlainText('Detail me')
    const app = createTestApp()

    const created = await request(app)
      .post('/templates')
      .field('title', `Detail ${Date.now()}`)
      .field('mergeFields', validMergeFields())
      .attach('file', buffer, 'detail.docx')

    const id = created.body.id as string
    const detail = await request(app).get(`/templates/${id}`)
    expect(detail.status).toBe(200)
    expect(detail.body.mergeFields).toHaveLength(1)
    expect(detail.body.mergeFields[0].name).toBe('scope_amount')

    const docx = await request(app).get(`/templates/${id}/docx`)
    expect(docx.status).toBe(200)
    expect(docx.header['content-type']).toContain('wordprocessingml')
  })

  it('returns title_taken for duplicate title', async () => {
    const buffer = buildMinimalDocxWithPlainText('Dup')
    const app = createTestApp()
    const fields = {
      title: 'Dup Title',
      mergeFields: validMergeFields(),
    }

    const first = await request(app)
      .post('/templates')
      .field('title', fields.title)
      .field('mergeFields', fields.mergeFields)
      .attach('file', buffer, 'a.docx')
    expect(first.status).toBe(201)
    const before = templateCount()

    const second = await request(app)
      .post('/templates')
      .field('title', fields.title)
      .field('mergeFields', fields.mergeFields)
      .attach('file', buffer, 'b.docx')

    expect(second.status).toBe(422)
    expect(second.body.error.code).toBe('title_taken')
    expect(templateCount()).toBe(before)
  })

  it(
    'GET /templates returns at most 100 newest first',
    async () => {
      const database = getDb()
      const insert = database.prepare(
        `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
       VALUES (?, ?, NULL, ?, ?)`,
      )
      for (let i = 0; i < 101; i += 1) {
        const confirmedAt = new Date(
          Date.UTC(2020, 0, 1, 0, 0, i),
        ).toISOString()
        insert.run(
          `id-${i}`,
          `Title ${i}`,
          Buffer.from(`blob-${i}`),
          confirmedAt,
        )
      }

      const app = createTestApp()
      const res = await request(app).get('/templates')
      expect(res.status).toBe(200)
      expect(res.body.templates.length).toBeLessThanOrEqual(100)
      const confirmedAts = res.body.templates.map(
        (t: { confirmedAt: string }) => t.confirmedAt,
      )
      const sorted = [...confirmedAts].sort((a, b) => (a < b ? 1 : -1))
      expect(confirmedAts).toEqual(sorted)
    },
    integrationTimeoutMs,
  )

  it('DELETE /templates/:id removes rows', async () => {
    const buffer = buildMinimalDocxWithPlainText('Delete me')
    const app = createTestApp()
    const created = await request(app)
      .post('/templates')
      .field('title', `Delete ${Date.now()}`)
      .field('mergeFields', validMergeFields())
      .attach('file', buffer, 'del.docx')
    const id = created.body.id as string

    const del = await request(app).delete(`/templates/${id}`)
    expect(del.status).toBe(204)
    expect(
      (
        getDb()
          .prepare('SELECT COUNT(*) AS c FROM template WHERE id = ?')
          .get(id) as { c: number }
      ).c,
    ).toBe(0)
  })

  it('DELETE unknown id returns not_found', async () => {
    const app = createTestApp()
    const res = await request(app).delete('/templates/does-not-exist')
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('not_found')
  })

  it('POST /templates accepts only additional_field merge fields', async () => {
    const buffer = buildMinimalDocxWithPlainText('Additional only')
    const app = createTestApp()
    const before = templateCount()

    const res = await request(app)
      .post('/templates')
      .field('title', `Additional only ${Date.now()}`)
      .field(
        'mergeFields',
        JSON.stringify([
          {
            name: 'scope_amount',
            description: 'Amount',
            snippet: '$1',
            bodyOccurrences: 1,
            headerOccurrences: 0,
            footerOccurrences: 0,
            definitionSource: 'additional_field',
          },
        ]),
      )
      .attach('file', buffer, 'extra.docx')

    expect(res.status).toBe(201)
    expect(templateCount()).toBe(before + 1)
  })

  it('rejects confirm when file lacks PK magic bytes', async () => {
    const buffer = Buffer.from('not-a-docx')
    const app = createTestApp()
    const before = templateCount()

    const res = await request(app)
      .post('/templates')
      .field('title', `No PK ${Date.now()}`)
      .field('mergeFields', validMergeFields())
      .attach('file', buffer, 'bad.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('file_unreadable')
    expect(templateCount()).toBe(before)
  })

  it('analyze does not persist templates', async () => {
    const before = templateCount()
    const buffer = readFileSync(
      join(repoRoot, 'docs', 'subcontract-gulfstream-mechanical.docx'),
    )
    const app = createTestApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', buffer, 'subcontract-gulfstream-mechanical.docx')

    expect(res.status).toBe(200)
    expect(templateCount()).toBe(before)
  })
})
