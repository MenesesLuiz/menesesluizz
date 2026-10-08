import { cn } from '@/lib/utils'

export function SectionLabel({ index, children, className }: { index: string; children: string; className?: string }) {
  return (
    <p data-reveal className={cn('font-display text-crimson flex items-center gap-3 text-sm tracking-[0.25em]', className)}>
      <span>{index}</span>
      <span aria-hidden className="h-px w-8 bg-current" />
      <span>{children}</span>
    </p>
  )
}
