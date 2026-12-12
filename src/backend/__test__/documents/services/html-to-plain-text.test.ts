import { describe, expect, it } from 'vitest'
import { htmlToPlainText } from '../../../modules/documents/utils/html-to-plain-text.js'

describe('htmlToPlainText', () => {
  it('puts each paragraph on its own line and tabs between table cells', () => {
    const html =
      '<p><strong>SUBCONTRACT AGREEMENT</strong></p><p>Electrical Work</p>' +
      '<table><tbody>' +
      '<tr><td><p><strong>Project Number</strong></p></td><td><p>NB-2026-031</p></td></tr>' +
      '<tr><td><p><strong>Owner</strong></p></td><td><p>Riverside Health Partners, LLC</p></td></tr>' +
      '</tbody></table><p></p><p>ARTICLE 1. SCOPE OF WORK</p>'

    expect(htmlToPlainText(html)).toBe(
      [
        'SUBCONTRACT AGREEMENT',
        'Electrical Work',
        'Project Number\tNB-2026-031',
        'Owner\tRiverside Health Partners, LLC',
        '',
        'ARTICLE 1. SCOPE OF WORK',
      ].join('\n'),
    )
  })

  it('decodes entities and keeps inline formatting text in place', () => {
    expect(
      htmlToPlainText('<p>Smith &amp; Sons, <em>Inc.</em>&nbsp;&#8220;Owner&#x201D;</p>'),
    ).toBe('Smith & Sons, Inc. \u201COwner\u201D')
  })
})
