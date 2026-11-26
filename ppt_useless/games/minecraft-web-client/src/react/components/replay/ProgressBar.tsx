import { DARK_COLORS } from './constants'

interface Props {
  current: number
  total: number
}

export default function ProgressBar ({ current, total }: Props) {
  const progress = total > 0
    ? Math.max(0, Math.min(100, current / total * 100))
    : 0

  return (
    <div
      aria-label="Replay progress"
      aria-valuemax={total}
      aria-valuemin={0}
      aria-valuenow={Math.max(0, Math.min(total, current))}
      role="progressbar"
      style={{
        flex: 1,
        height: '8px',
        overflow: 'hidden',
        borderRadius: '4px',
        background: DARK_COLORS.border,
      }}
    >
      <div
        style={{
          width: `${progress}%`,
          height: '100%',
          background: DARK_COLORS.client,
          transition: 'width 0.15s ease',
        }}
      />
    </div>
  )
}
