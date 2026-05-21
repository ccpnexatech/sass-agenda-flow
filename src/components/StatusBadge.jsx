import { Badge } from './ui/badge'

const STATUS_MAP = {
  confirmed: { label: 'Confirmado', variant: 'success' },
  pending:   { label: 'Pendente',   variant: 'warning' },
  cancelled: { label: 'Cancelado',  variant: 'destructive' },
  completed: { label: 'Concluído',  variant: 'secondary' },
}

export function StatusBadge({ status }) {
  const { label, variant } = STATUS_MAP[status] || { label: status, variant: 'outline' }
  return <Badge variant={variant}>{label}</Badge>
}
