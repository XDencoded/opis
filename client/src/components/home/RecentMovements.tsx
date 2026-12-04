import { History } from 'lucide-react'

import type { Movement, UnitAction } from '../../types'
import { cn } from '../../lib/cn'

const ACTION_LABELS: Record<UnitAction, { label: string; cls: string }> = {
	issue: { label: 'Выдача', cls: 'bg-blue-50 text-blue-700' },
	return: { label: 'Возврат', cls: 'bg-cyan-50 text-cyan-700' },
	break: { label: 'Поломка', cls: 'bg-amber-50 text-amber-700' },
	repair: { label: 'Ремонт', cls: 'bg-emerald-50 text-emerald-700' },
	writeoff: { label: 'Списание', cls: 'bg-red-50 text-red-700' },
	lost: { label: 'Потеря', cls: 'bg-orange-50 text-orange-700' }
}

interface RecentMovementsProps {
	movements: Movement[]
}

export function RecentMovements({ movements }: RecentMovementsProps) {
	return (
		<div className="card p-5">
			<div className="flex items-center gap-2 mb-4">
				<History className="w-4.5 h-4.5 text-zinc-400" />
				<h2 className="font-semibold">Последние операции</h2>
			</div>
			{movements.length === 0 ? (
				<p className="text-sm text-zinc-400 py-4 text-center">Операций пока не было</p>
			) : (
				<ul className="flex flex-col divide-y divide-zinc-100">
					{movements.map(movement => {
						const action = ACTION_LABELS[movement.action] ?? {
							label: movement.action,
							cls: 'bg-zinc-100 text-zinc-600'
						}
						return (
							<li key={movement.id} className="flex items-center gap-3 py-2.5">
								<span
									className={cn(
										'inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0',
										action.cls
									)}
								>
									{action.label}
								</span>
								<span className="text-sm text-zinc-700 truncate flex-1 min-w-0">
									{movement.Unit?.name ?? '—'}
									{movement.Unit?.inventoryNumber && (
										<span className="text-zinc-400 font-mono text-xs ml-1.5">
											№ {movement.Unit.inventoryNumber}
										</span>
									)}
								</span>
								<span className="text-xs text-zinc-400 truncate max-w-32">
									{movement.Employee
										? `${movement.Employee.lastName} ${movement.Employee.firstName}`
										: '—'}
								</span>
							</li>
						)
					})}
				</ul>
			)}
		</div>
	)
}
