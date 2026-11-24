import { cn } from '@/lib/utils'

import * as React from 'react'

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      className={cn(
        'flex h-24 w-full rounded-md border bg-input p-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none resize-none',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
)

Textarea.displayName = 'Textarea'

export { Textarea }
