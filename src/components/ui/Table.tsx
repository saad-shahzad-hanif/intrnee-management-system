import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface TableProps {
  children: React.ReactNode
  className?: string
}

interface TableHeadProps {
  children: React.ReactNode
  className?: string
}

interface TableBodyProps {
  children: React.ReactNode
}

interface TableRowProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  isClickable?: boolean
}

interface TableHeaderCellProps {
  children: React.ReactNode
  className?: string
}

interface TableCellProps {
  children: React.ReactNode
  className?: string
}

export function Table({ children, className }: TableProps) {
  return (
    <div className={cn('rounded-2xl border border-slate-200/60 overflow-hidden bg-white', className)}>
      <table className="w-full">{children}</table>
    </div>
  )
}

export function TableHead({ children, className }: TableHeadProps) {
  return (
    <thead className={cn('border-b-2 border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50', className)}>
      {children}
    </thead>
  )
}

export function TableBody({ children }: TableBodyProps) {
  return <tbody>{children}</tbody>
}

export function TableRow({ children, className, onClick, isClickable }: TableRowProps) {
  return (
    <motion.tr
      whileHover={isClickable ? { backgroundColor: 'rgba(226, 232, 240, 0.5)' } : undefined}
      onClick={onClick}
      className={cn(
        'border-b border-slate-100 transition-colors duration-200',
        isClickable && 'cursor-pointer hover:bg-slate-50',
        className,
      )}
    >
      {children}
    </motion.tr>
  )
}

export function TableHeaderCell({ children, className }: TableHeaderCellProps) {
  return (
    <th
      className={cn(
        'px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wide',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function TableCell({ children, className }: TableCellProps) {
  return (
    <td className={cn('px-6 py-4 text-sm text-slate-700', className)}>
      {children}
    </td>
  )
}
