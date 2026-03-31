import * as React from 'react'
import { cn } from '../lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon?: React.ReactNode
  trend?: { value: number; positive: boolean }
  className?: string
  accent?: 'default' | 'success' | 'warning' | 'danger'
}

export function StatCard({ title, value, description, icon, trend, className, accent = 'default' }: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card p-6 shadow-sm',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className={cn('mt-2 text-3xl font-bold tracking-tight', {
            'text-foreground': accent === 'default',
            'text-green-600': accent === 'success',
            'text-yellow-600': accent === 'warning',
            'text-red-600': accent === 'danger',
          })}>
            {value}
          </p>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          )}
          {trend && (
            <div className={cn('mt-2 flex items-center gap-1 text-xs font-medium', {
              'text-green-600': trend.positive,
              'text-red-600': !trend.positive,
            })}>
              <span>{trend.positive ? '↑' : '↓'}</span>
              <span>{Math.abs(trend.value)}% em relação ao mês anterior</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={cn('flex h-12 w-12 items-center justify-center rounded-lg', {
            'bg-primary/10 text-primary': accent === 'default',
            'bg-green-100 text-green-600': accent === 'success',
            'bg-yellow-100 text-yellow-600': accent === 'warning',
            'bg-red-100 text-red-600': accent === 'danger',
          })}>
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
