import { vi } from 'vitest'

/**
 * Automated tests never run @superdoc/sdk. Route and upload tests stub
 * `withSuperDocTextFromBuffer` below; integration with real SuperDoc stays
 * out of `npm test` (use manual QA / optional live suite later).
 */
process.env.FRONTEND_DEV_URL = ''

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

  return { superDocGetTextMock, withSuperDocTextFromBufferMock }
})

vi.mock('../modules/documents/services/superdoc-runtime.js', () => ({
  withSuperDocTextFromBuffer: mocks.withSuperDocTextFromBufferMock,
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

export function resetSuperDocRuntimeMock(): void {
  mocks.withSuperDocTextFromBufferMock.mockReset()
  mocks.superDocGetTextMock.mockReset()
  mocks.superDocGetTextMock.mockResolvedValue(
    'Synthetic subcontract text for automated tests.',
  )
  mocks.withSuperDocTextFromBufferMock.mockImplementation(defaultWithSuperDoc)
}

resetSuperDocRuntimeMock()
