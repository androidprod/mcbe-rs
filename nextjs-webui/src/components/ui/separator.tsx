import { cn } from '@/lib/utils'

import * as React from 'react'

const Separator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      className={cn('my-4 h-px bg-divider', className)}
      ref={ref}
      {...props}
    />
  )
)

Separator.displayName = 'Separator'

export { Separator }
