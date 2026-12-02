const SIZE = {
  sm: { box: 'h-5 w-5', ring: 'border-[2px]', label: 'text-xs' },
  md: { box: 'h-10 w-10', ring: 'border-[2.5px]', label: 'text-sm' },
  lg: { box: 'h-14 w-14', ring: 'border-[3px]', label: 'text-sm' },
}

/**
 * Brand loader — CSS-only, GPU-friendly, reduced-motion safe.
 * @param {'sm'|'md'|'lg'} size
 * @param {'brand'|'light'} tone  light = white/gold for dark surfaces
 */
export function Loader({
  size = 'md',
  label,
  tone = 'brand',
  className = '',
  labelClassName = '',
  inline = false,
  direction = 'column',
}) {
  const s = SIZE[size] || SIZE.md
  const rings =
    tone === 'light'
      ? {
          outer: 'border-white/25 border-t-white border-r-white/70',
          inner: 'border-gold/30 border-b-gold border-l-gold/80',
          core: 'bg-gold/80',
        }
      : {
          outer: 'border-brand/20 border-t-brand border-r-brand/70',
          inner: 'border-gold/25 border-b-gold border-l-gold/80',
          core: 'bg-brand',
        }

  return (
    <div
      className={[
        inline ? 'inline-flex' : 'flex',
        direction === 'row' ? 'flex-row' : 'flex-col',
        'items-center justify-center gap-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className={['loader-mark relative inline-flex', s.box].join(' ')} aria-hidden="true">
        <span
          className={[
            'loader-ring loader-ring--outer absolute inset-0 rounded-full border-solid',
            s.ring,
            rings.outer,
          ].join(' ')}
        />
        <span
          className={[
            'loader-ring loader-ring--inner absolute inset-[18%] rounded-full border-solid',
            s.ring,
            rings.inner,
          ].join(' ')}
        />
        <span
          className={[
            'loader-core absolute left-1/2 top-1/2 h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full',
            rings.core,
          ].join(' ')}
        />
      </span>
      {label ? (
        <span
          className={[
            'max-w-[16rem] text-center font-medium tracking-wide text-muted',
            s.label,
            labelClassName,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  )
}

/** Full-area page / section loader */
export function PageLoader({
  label = 'Loading…',
  fill = false,
  tone = 'brand',
  className = '',
}) {
  return (
    <div
      className={[
        'flex w-full items-center justify-center px-4',
        fill ? 'min-h-[min(60vh,28rem)] flex-1 py-16' : 'py-12 sm:py-16',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Loader size="lg" label={label} tone={tone} />
    </div>
  )
}

/** Compact spinner for buttons / table cells */
export function InlineLoader({ label, tone = 'brand', className = '' }) {
  return (
    <Loader
      size="sm"
      label={label}
      tone={tone}
      inline
      direction="row"
      className={['gap-2.5', className].filter(Boolean).join(' ')}
      labelClassName="text-current"
    />
  )
}

/** Spinner + label for busy buttons (use tone="light" on dark/brand buttons) */
export function ButtonBusy({ label, tone = 'light' }) {
  return (
    <InlineLoader
      label={label}
      tone={tone}
      className="pointer-events-none justify-center text-inherit"
    />
  )
}

export default Loader
