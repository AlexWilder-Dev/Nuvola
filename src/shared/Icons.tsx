interface P {
  className?: string
}

const base = { viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true, focusable: false } as const

export const Arrow = ({ className = 'icon' }: P) => (
  <svg className={className} {...base}>
    <path d="M3.5 10h12M10.5 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** leaves the site: OpenTable, Just Eat, Maps */
export const Out = ({ className = 'icon' }: P) => (
  <svg className={className} {...base}>
    <path d="M7 5h8v8M15 5 5.5 14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Pin = ({ className = 'icon' }: P) => (
  <svg className={className} {...base}>
    <path d="M10 18s5.5-5 5.5-9.5a5.5 5.5 0 0 0-11 0C4.500 13 10 18 10 18Z" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="10" cy="8.500" r="2" fill="currentColor" />
  </svg>
)

export const Clock = ({ className = 'icon' }: P) => (
  <svg className={className} {...base}>
    <circle cx="10" cy="10" r="7.200" stroke="currentColor" strokeWidth="1.8" />
    <path d="M10 6v4l2.700 1.800" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

export const Star = ({ className = 'icon' }: P) => (
  <svg className={className} {...base}>
    <path d="m10 2 2.450 5.100 5.550.800-4 3.900.950 5.550L10 14.700l-4.950 2.650L6 11.800 2 7.900l5.550-.800L10 2Z" fill="currentColor" />
  </svg>
)

export const Phone = ({ className = 'icon' }: P) => (
  <svg className={className} {...base}>
    <path
      d="M6.300 3.500 4.400 4.200c-.700.300-1.100 1-.900 1.800 1.100 4.900 4.600 8.900 9.300 10.500.700.300 1.500-.100 1.800-.800l.800-1.900a1 1 0 0 0-.400-1.200l-2.300-1.500a1 1 0 0 0-1.200.100l-1 .900a8.200 8.200 0 0 1-3.300-3.700l1-.900a1 1 0 0 0 .200-1.200L7.500 3.900a1 1 0 0 0-1.200-.400Z"
      stroke="currentColor"
      strokeWidth="1.700"
      strokeLinejoin="round"
    />
  </svg>
)

export const Chevron = ({ className = 'icon' }: P) => (
  <svg className={className} {...base}>
    <path d="m5.500 8 4.500 4.500L14.500 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Tick = ({ className = 'icon' }: P) => (
  <svg className={className} {...base}>
    <path d="m4.500 10.500 3.500 3.500 7.500-8" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
