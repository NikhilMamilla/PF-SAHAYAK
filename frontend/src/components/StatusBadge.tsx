import type { HTMLAttributes } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { useSession } from '@/context/SessionContext'
import { t } from '@/lib/i18n'

const statusBadgeVariants = cva(
      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-small font-heading font-bold',
  {
    variants: {
      status: {
        pass: 'bg-pass-bg text-pass',
        warning: 'bg-warning-bg text-warning',
        fail: 'bg-fail-bg text-fail',
        info: 'bg-info-bg text-info',
      },
    },
    defaultVariants: {
      status: 'info',
    },
  },
)

const STATUS_ICONS = {
  pass: CheckCircle2,
  warning: AlertTriangle,
  fail: XCircle,
  info: Info,
} as const

const STATUS_LABELS = {
  pass: 'status.pass',
  warning: 'status.warning',
  fail: 'status.fail',
  info: 'status.info',
} as const

export type StatusKind = 'pass' | 'warning' | 'fail' | 'info'

export interface StatusBadgeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>,
    VariantProps<typeof statusBadgeVariants> {
  status: StatusKind
  label?: string
}

export function StatusBadge({ status, label, className, ...props }: StatusBadgeProps) {
  const { lang } = useSession()
  const Icon = STATUS_ICONS[status]
  const text = label ?? t(lang, STATUS_LABELS[status])

  return (
    <span className={cn(statusBadgeVariants({ status }), className)} role="status" {...props}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </span>
  )
}
