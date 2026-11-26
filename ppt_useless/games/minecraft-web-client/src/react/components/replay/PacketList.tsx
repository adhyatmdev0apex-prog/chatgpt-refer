import type { PacketData } from '../../ReplayPanel'
import { DARK_COLORS } from './constants'

interface Props {
  packets: readonly PacketData[]
  filter: string
  maxHeight: number
}

export default function PacketList ({ packets, filter, maxHeight }: Props) {
  return (
    <div
      aria-label={filter ? `Packets matching ${filter}` : 'Packets'}
      style={{
        maxHeight,
        overflowY: 'auto',
        border: `1px solid ${DARK_COLORS.border}`,
        borderRadius: '4px',
        background: DARK_COLORS.input,
      }}
    >
      {packets.length === 0 ? (
        <div style={{ padding: '10px', color: DARK_COLORS.muted, fontSize: '11px' }}>
          No packets to show
        </div>
      ) : packets.map((packet, index) => (
        <details
          key={`${packet.position}-${index}`}
          style={{ padding: '5px 8px', borderBottom: `1px solid ${DARK_COLORS.border}` }}
        >
          <summary style={{ cursor: 'pointer', fontFamily: 'monospace', fontSize: '11px' }}>
            <span style={{ color: packet.isFromClient ? DARK_COLORS.client : DARK_COLORS.muted }}>
              {packet.isFromClient ? 'C → S' : 'S → C'}
            </span>
            {' '}
            <span style={{ color: DARK_COLORS.text }}>{packet.name}</span>
            {packet.isUpcoming && <span style={{ color: DARK_COLORS.muted }}> (upcoming)</span>}
          </summary>
          <pre style={{ margin: '6px 0 0', overflowX: 'auto', color: DARK_COLORS.text, fontSize: '10px' }}>
            {JSON.stringify(packet.data, null, 2)}
          </pre>
        </details>
      ))}
    </div>
  )
}
