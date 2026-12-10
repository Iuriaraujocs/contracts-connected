import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FileDropzone from './FileDropzone.vue'

describe('FileDropzone', () => {
  it('rejects non-word files immediately', async () => {
    const wrapper = mount(FileDropzone, {
      props: { fileName: null, opening: false },
    })
    const pdf = new File(['pdf'], 'notes.pdf', { type: 'application/pdf' })
    const input = wrapper.find('input[type="file"]')
    Object.defineProperty(input.element, 'files', {
      value: [pdf],
    })
    await input.trigger('change')
    expect(wrapper.emitted('reject')).toBeTruthy()
    expect(wrapper.emitted('select')).toBeFalsy()
  })

  it('emits select for docx files', async () => {
    const wrapper = mount(FileDropzone, {
      props: { fileName: null, opening: false },
    })
    const docx = new File(['docx'], 'sample.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    })
    const input = wrapper.find('input[type="file"]')
    Object.defineProperty(input.element, 'files', {
      value: [docx],
    })
    await input.trigger('change')
    expect(wrapper.emitted('select')?.[0]?.[0]).toBe(docx)
  })
})