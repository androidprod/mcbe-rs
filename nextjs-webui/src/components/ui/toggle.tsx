import { cn } from '@/lib/utils'

import * as React from 'react'

const Toggle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-full border bg-input px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
)

Toggle.displayName = 'Toggle'

export { Toggle }
