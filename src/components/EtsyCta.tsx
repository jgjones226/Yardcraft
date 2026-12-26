import { ETSY_WORKBOOK_URL } from '../etsy'

export function EtsyHeroCta() {
  return (
    <a
      className="etsy-cta etsy-cta-hero no-print"
      href={ETSY_WORKBOOK_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      Prefer Excel or Google Sheets? Get the offline workbook ($29) →
    </a>
  )
}

export function EtsyWorkbookCard() {
  return (
    <section className="panel etsy-cta etsy-workbook no-print" id="workbook">
      <p className="eyebrow">BlueCollarToolCo</p>
      <h2>Available Now — Excel &amp; Google Sheets Workbook ($29)</h2>
      <p>
        Prefer an offline spreadsheet on the truck or in the office? The BlueCollarToolCo workbook
        covers the same concrete quote math in Excel and Google Sheets.
      </p>
      <a
        className="btn amber etsy-cta-link"
        href={ETSY_WORKBOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Download Excel &amp; Google Sheets Version ($29)
      </a>
    </section>
  )
}
