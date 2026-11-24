import { cn } from '@/lib/utils'

import * as React from 'react'

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      className={cn(
        'flex h-10 w-full rounded-md border bg-input p-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none',
        className,
      )}
      type={type}
      ref={ref}
      {...props}
    />
  )
)

Input.displayName = 'Input'

export { Input }
