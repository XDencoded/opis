import { Crown } from 'lucide-react'

import type { EmployeeOption } from '../../types'
import { cn } from '../../lib/cn'
import { getDepartmentColor } from '../../lib/colors'
import { Avatar } from '../ui/Avatar'

interface TopHoldersProps {
	holders: { employee: EmployeeOption; count: number }[]
}

export function TopHolders({ holders }: TopHoldersProps) {
	const max = Math.max(1, ...holders.map(h => h.count))

	return (
		<div className="card p-5">
			<div className="flex items-center gap-2 mb-4">
				<Crown className="w-4.5 h-4.5 text-amber-500" />
				<h2 className="font-semibold">Больше всего техники у</h2>
			</div>
			{holders.length === 0 ? (
				<p className="text-sm text-zinc-400 py-4 text-center">Пока никто не держит технику</p>
			) : (
				<ul className="flex flex-col gap-3">
					{holders.map(({ employee, count }, i) => {
						const color = getDepartmentColor(employee.departmentId ?? 0)
						return (
							<li key={employee.id} className="flex items-center gap-3">
								<span className="text-xs font-bold text-zinc-300 w-4">{i + 1}</span>
								<Avatar
									text={`${employee.lastName[0]}${employee.firstName[0]}`}
									className={cn('!w-7 !h-7 !text-[11px]', color.avatar)}
									isHead={employee.isHead}
								/>
								<div className="min-w-0 flex-1">
									<div className="text-sm font-medium text-zinc-800 truncate">
										{employee.lastName} {employee.firstName}
									</div>
									<div className="text-xs text-zinc-400 truncate">
										{employee.departmentName || '—'}
									</div>
								</div>
								<div className="w-24 h-2 rounded-full bg-zinc-100 overflow-hidden shrink-0">
									<div
										className={cn('h-full rounded-full', color.bar)}
										style={{ width: `${(count / max) * 100}%` }}
									/>
								</div>
								<span className="text-sm font-semibold text-zinc-600 w-6 text-right">{count}</span>
							</li>
						)
					})}
				</ul>
			)}
		</div>
	)
}
