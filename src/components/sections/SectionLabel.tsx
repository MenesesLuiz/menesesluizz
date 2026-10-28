import { cn } from '@/lib/utils'

/** Rótulo da seção: número no círculo vermelho e o nome da seção. */
export function SectionLabel({ index, children, className }: { index: number; children: string; className?: string }) {
  return (
    <p data-reveal className={cn('flex items-center gap-3', className)}>
      <span className="bg-beni text-kinari font-display grid size-9 place-items-center rounded-full text-sm">
        {String(index).padStart(2, '0')}
      </span>
      <span className="font-display text-sm tracking-[0.25em]">{children}</span>
    </p>
  )
}
