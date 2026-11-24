import { cn } from '@/lib/utils'

import * as React from 'react'

import { Slot } from '@radix-ui/react-slot'

const variants = {
  default:
    'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none bg-primary text-primary-hover hover:bg-primary/90',
  destructive:
    'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-2 destructive:bg-destructive destructive-text-destructive hover:destructive/90',
  outline:
    'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium border border-input text foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-2 bg-transparent hover:bg-accent text-accent hover:bg-accent/90',
  secondary:
    'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium border border-input bg-background hover:bg-accent text-accent hover:bg-accent/90',
  link:
    'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium underline-offset-4 hover:underline text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-2 underline-offset-4',
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants
  size?: 'default' | 'sm' | 'lg' | 'icon'
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    void size

    return (
      <Comp
        className={cn(
          variants[variant],
          className,
        )}
        ref={ref}
        {...props}
      />
    )
  }
)

Button.displayName = 'Button'

export { Button }
