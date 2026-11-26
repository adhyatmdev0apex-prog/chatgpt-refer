import { DARK_COLORS } from './constants'

interface Props {
  value: string
  onChange: (value: string) => void
  hiddenCount: number
  shownCount: number
  onClearFilter: () => void
  clientPacketsAutocomplete: string[]
  serverPacketsAutocomplete: string[]
}

export default function FilterInput ({
  value,
  onChange,
  hiddenCount,
  shownCount,
  onClearFilter,
  clientPacketsAutocomplete,
  serverPacketsAutocomplete,
}: Props) {
  const packetNames = [...new Set([
    ...clientPacketsAutocomplete,
    ...serverPacketsAutocomplete,
  ])]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', gap: '6px' }}>
        <input
          aria-label="Filter packets"
          list="replay-packet-names"
          onChange={event => onChange(event.currentTarget.value)}
          placeholder="Filter packets; prefix with ! to exclude"
          style={{
            minWidth: 0,
            flex: 1,
            padding: '6px 8px',
            border: `1px solid ${DARK_COLORS.border}`,
            borderRadius: '4px',
            background: DARK_COLORS.input,
            color: DARK_COLORS.text,
          }}
          value={value}
        />
        <datalist id="replay-packet-names">
          {packetNames.map(name => <option key={name} value={name} />)}
        </datalist>
        <button
          onClick={onClearFilter}
          style={{
            padding: '4px 8px',
            border: `1px solid ${DARK_COLORS.border}`,
            borderRadius: '4px',
            background: DARK_COLORS.input,
            color: DARK_COLORS.text,
            cursor: 'pointer',
          }}
          type="button"
        >
          Clear
        </button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: DARK_COLORS.muted, fontSize: '10px' }}>
        <span>{shownCount} shown</span>
        <span>{hiddenCount} hidden</span>
      </div>
    </div>
  )
}
