import './field-label.css'

/** Internal: the label with `labelEnd` content at the other end of its row. Just the label when there is none. */
export function FieldLabelRow({ end, children }: { end?: React.ReactNode; children: React.ReactNode }) {
  if (end == null) return children
  return (
    <div className="rudi-field-label-row">
      {children}
      <div className="rudi-field-label-row__end">{end}</div>
    </div>
  )
}
