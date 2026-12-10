import { vi } from 'vitest'

/**
 * Automated tests never run @superdoc/sdk. Route and upload tests stub
 * `withSuperDocTextFromBuffer` below; integration with real SuperDoc stays
 * out of `npm test` (use manual QA / optional live suite later).
 */
process.env.FRONTEND_DEV_URL = ''

/** Docker Compose loads real keys from `.env`; tests must never call Gemini or Groq. */
delete process.env.GOOGLE_GENERATIVE_AI_API_KEY
delete process.env.GROQ_API_KEY

vi.mock('@superdoc/sdk', () => ({
  SuperDocClient: vi.fn(() => {
    throw new Error(
      '@superdoc/sdk must not load during npm test; use setup-mocks instead.',
    )
  }),
}))

const mocks = vi.hoisted(() => {
  const superDocGetTextMock = vi
    .fn<() => Promise<string>>()
    .mockResolvedValue('Synthetic subcontract text for automated tests.')

  const withSuperDocTextFromBufferMock = vi.fn(
    async (
      _buffer: Buffer,
      readText: (getText: () => Promise<string>) => Promise<string>,
    ) => readText(() => superDocGetTextMock()),
  )

  const mergeTagApplications: Array<{ tag: string; value: string }> = []

  const withSuperDocDocumentFromBufferMock = vi.fn(
    async (
      _buffer: Buffer,
      run: (session: {
        doc: {
          contentControls: {
            selectByTag: (params: { tag: string }) => Promise<{
              items: Array<{ target: { nodeId: string } }>
            }>
            text: {
              setValue: (params: {
                target: { nodeId: string }
                value: string
              }) => Promise<unknown>
            }
          }
        }
        workDir: string
        sourcePath: string
      }) => Promise<Buffer>,
    ) => {
      const doc = {
        contentControls: {
          selectByTag: vi.fn(async ({ tag }: { tag: string }) => ({
            items: [{ target: { nodeId: `mock-${tag}` } }],
          })),
          text: {
            setValue: vi.fn(
              async ({
                target,
                value,
              }: {
                target: { nodeId: string }
                value: string
              }) => {
                const tag = target.nodeId.replace(/^mock-/, '')
                mergeTagApplications.push({ tag, value })
              },
            ),
          },
        },
      }

      return run({
        doc,
        workDir: '/tmp/mock-superdoc',
        sourcePath: '/tmp/mock-superdoc/template.docx',
      })
    },
  )

  const exportSuperDocDocumentToBufferMock = vi
    .fn<() => Promise<Buffer>>()
    .mockResolvedValue(Buffer.from('PK\x03\x04mock-docx-bytes'))

  return {
    superDocGetTextMock,
    withSuperDocTextFromBufferMock,
    withSuperDocDocumentFromBufferMock,
    exportSuperDocDocumentToBufferMock,
    mergeTagApplications,
  }
})

vi.mock('../modules/documents/services/superdoc-runtime.js', () => ({
  withSuperDocTextFromBuffer: mocks.withSuperDocTextFromBufferMock,
  withSuperDocDocumentFromBuffer: mocks.withSuperDocDocumentFromBufferMock,
  exportSuperDocDocumentToBuffer: mocks.exportSuperDocDocumentToBufferMock,
  disposeSuperDocRuntime: vi.fn().mockResolvedValue(undefined),
}))

const defaultWithSuperDoc = async (
  _buffer: Buffer,
  readText: (getText: () => Promise<string>) => Promise<string>,
) => {
  mocks.superDocGetTextMock.mockResolvedValue(
    'Synthetic subcontract text for automated tests.',
  )
  return readText(() => mocks.superDocGetTextMock())
}

export const withSuperDocTextFromBufferMock =
  mocks.withSuperDocTextFromBufferMock

export const withSuperDocDocumentFromBufferMock =
  mocks.withSuperDocDocumentFromBufferMock

export const exportSuperDocDocumentToBufferMock =
  mocks.exportSuperDocDocumentToBufferMock

export const mergeTagApplicationsMock = mocks.mergeTagApplications

export function resetSuperDocRuntimeMock(): void {
  mocks.withSuperDocTextFromBufferMock.mockReset()
  mocks.superDocGetTextMock.mockReset()
  mocks.withSuperDocDocumentFromBufferMock.mockReset()
  mocks.exportSuperDocDocumentToBufferMock.mockReset()
  mocks.mergeTagApplications.length = 0
  mocks.superDocGetTextMock.mockResolvedValue(
    'Synthetic subcontract text for automated tests.',
  )
  mocks.withSuperDocTextFromBufferMock.mockImplementation(defaultWithSuperDoc)
  mocks.withSuperDocDocumentFromBufferMock.mockImplementation(
    async (
      _buffer: Buffer,
      run: (session: {
        doc: {
          contentControls: {
            selectByTag: (params: { tag: string }) => Promise<{
              items: Array<{ target: { nodeId: string } }>
            }>
            text: {
              setValue: (params: {
                target: { nodeId: string }
                value: string
              }) => Promise<unknown>
            }
          }
        }
        workDir: string
        sourcePath: string
      }) => Promise<Buffer>,
    ) => {
      const doc = {
        contentControls: {
          selectByTag: vi.fn(async ({ tag }: { tag: string }) => ({
            items: [{ target: { nodeId: `mock-${tag}` } }],
          })),
          text: {
            setValue: vi.fn(
              async ({
                target,
                value,
              }: {
                target: { nodeId: string }
                value: string
              }) => {
                const tag = target.nodeId.replace(/^mock-/, '')
                mocks.mergeTagApplications.push({ tag, value })
              },
            ),
          },
        },
      }

      return run({
        doc,
        workDir: '/tmp/mock-superdoc',
        sourcePath: '/tmp/mock-superdoc/template.docx',
      })
    },
  )
  mocks.exportSuperDocDocumentToBufferMock.mockResolvedValue(
    Buffer.from('PK\x03\x04mock-docx-bytes'),
  )
}

resetSuperDocRuntimeMock()
