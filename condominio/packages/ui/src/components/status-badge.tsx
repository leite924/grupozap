import * as React from 'react'
import { Badge } from './badge'

type StatusChamado = 'aberto' | 'em_andamento' | 'resolvido' | 'cancelado'
type StatusReserva = 'pendente' | 'confirmada' | 'cancelada'
type StatusCobranca = 'pendente' | 'pago' | 'vencido' | 'cancelado'
type StatusEncomenda = 'aguardando' | 'retirada'
type PrioridadeChamado = 'baixa' | 'media' | 'alta' | 'urgente'

const chamadoLabels: Record<StatusChamado, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' }> = {
  aberto: { label: 'Aberto', variant: 'info' },
  em_andamento: { label: 'Em Andamento', variant: 'warning' },
  resolvido: { label: 'Resolvido', variant: 'success' },
  cancelado: { label: 'Cancelado', variant: 'default' },
}

const reservaLabels: Record<StatusReserva, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' }> = {
  pendente: { label: 'Pendente', variant: 'warning' },
  confirmada: { label: 'Confirmada', variant: 'success' },
  cancelada: { label: 'Cancelada', variant: 'danger' },
}

const cobrancaLabels: Record<StatusCobranca, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' }> = {
  pendente: { label: 'Pendente', variant: 'warning' },
  pago: { label: 'Pago', variant: 'success' },
  vencido: { label: 'Vencido', variant: 'danger' },
  cancelado: { label: 'Cancelado', variant: 'default' },
}

const prioridadeLabels: Record<PrioridadeChamado, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' }> = {
  baixa: { label: 'Baixa', variant: 'default' },
  media: { label: 'Média', variant: 'info' },
  alta: { label: 'Alta', variant: 'warning' },
  urgente: { label: 'Urgente', variant: 'danger' },
}

export function StatusChamadoBadge({ status }: { status: StatusChamado }) {
  const { label, variant } = chamadoLabels[status]
  return <Badge variant={variant}>{label}</Badge>
}

export function StatusReservaBadge({ status }: { status: StatusReserva }) {
  const { label, variant } = reservaLabels[status]
  return <Badge variant={variant}>{label}</Badge>
}

export function StatusCobrancaBadge({ status }: { status: StatusCobranca }) {
  const { label, variant } = cobrancaLabels[status]
  return <Badge variant={variant}>{label}</Badge>
}

export function PrioridadeBadge({ prioridade }: { prioridade: PrioridadeChamado }) {
  const { label, variant } = prioridadeLabels[prioridade]
  return <Badge variant={variant}>{label}</Badge>
}

export function StatusEncomendaBadge({ status }: { status: StatusEncomenda }) {
  return (
    <Badge variant={status === 'aguardando' ? 'warning' : 'success'}>
      {status === 'aguardando' ? 'Aguardando' : 'Retirada'}
    </Badge>
  )
}
