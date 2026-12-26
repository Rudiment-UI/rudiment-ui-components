interface ChartDataTableProps {
  /** Becomes the table caption; the chart's accessible name. */
  caption: string
  /** Column headers, in order. */
  columns: string[]
  /** One array of cell values per row, aligned with `columns`. The first cell of each row is its row header. */
  rows: Array<Array<string | number | null | undefined>>
}

/**
 * Visually hidden table with the chart's numbers. The chart itself is a single `role="img"`,
 * which hides its contents from assistive technology, so this is how screen reader users get the data.
 * @internal
 */
export function ChartDataTable({ caption, columns, rows }: ChartDataTableProps) {
  return (
    // The hidden box is a div, because a table grows to fit its content whatever its width.
    <div className="rudi-chart__data">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {cell ?? ''}
                  </th>
                ) : (
                  <td key={j}>{cell ?? ''}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
