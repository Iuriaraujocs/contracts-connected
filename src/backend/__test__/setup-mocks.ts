import { vi } from 'vitest'
import type { SuperDocDocument } from '@superdoc/sdk'
import type { DocxEngine } from '../modules/documents/ports/docx-engine.js'

process.env.FRONTEND_DEV_URL = ''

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
  const mergeTagApplications: Array<{ tag: string; value: string }> = []

  const state = {
    extractPlainText: async () =>
      'Synthetic subcontract text for automated tests.',
    fillAndExport: async (
      _buffer: Buffer,
      run: (doc: SuperDocDocument) => Promise<void>,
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
      } as unknown as SuperDocDocument

      await run(doc)
      return Buffer.from('PK\x03\x04mock-docx-bytes')
    },
  }

  return { mergeTagApplications, state }
})

export const mergeTagApplicationsMock = mocks.mergeTagApplications

export function createFakeDocxEngine(): DocxEngine {
  return {
    ensureReady: vi.fn().mockResolvedValue(undefined),
    extractPlainText: vi.fn(async (buffer: Buffer) =>
      mocks.state.extractPlainText(buffer),
    ),
    fillAndExport: vi.fn(async (buffer, apply) =>
      mocks.state.fillAndExport(buffer, apply),
    ),
  }
}

export function resetSuperDocRuntimeMock(): void {
  mocks.mergeTagApplications.length = 0
  mocks.state.extractPlainText = async () =>
    'Synthetic subcontract text for automated tests.'
  mocks.state.fillAndExport = async (
    _buffer: Buffer,
    run: (doc: SuperDocDocument) => Promise<void>,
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
    } as unknown as SuperDocDocument
    await run(doc)
    return Buffer.from('PK\x03\x04mock-docx-bytes')
  }
}

export function mockExtractPlainText(
  impl: (buffer: Buffer) => Promise<string>,
): void {
  mocks.state.extractPlainText = impl
}

resetSuperDocRuntimeMock()