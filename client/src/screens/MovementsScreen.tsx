import { useCallback } from 'react'
import { History } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { UnitAction } from '../types'
import { cn } from '../lib/cn'

interface Props {
	onError: (message: string) => void
}

const ACTION_LABELS: Record<UnitAction, { label: string; cls: string }> = {
	issue: { label: 'Выдача', cls: 'bg-blue-50 text-blue-700' },
	return: { label: 'Возврат', cls: 'bg-cyan-50 text-cyan-700' },
	break: { label: 'Поломка', cls: 'bg-amber-50 text-amber-700' },
	repair: { label: 'Ремонт', cls: 'bg-emerald-50 text-emerald-700' },
	writeoff: { label: 'Списание', cls: 'bg-red-50 text-red-700' },
	lost: { label: 'Потеря', cls: 'bg-orange-50 text-orange-700' }
}

export function MovementsScreen({ onError }: Props) {
	const fetcher = useCallback(async () => {
		return { movements: await api.movements.list() }
	}, [])
	const { data } = useCollection(fetcher, onError)

	const movements = data?.movements ?? []

	const formatDate = (value: string) =>
		new Date(value).toLocaleString('ru-RU', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		})

	return (
		<div>
			<PageHeader
				title="Журнал движений"
				subtitle="История операций: выдачи, возвраты, поломки, ремонты и списания (последние 200)."
			/>

			<div className="card overflow-hidden">
				<div className="bg-zinc-900 px-4 py-3 flex items-center gap-2">
					<History className="w-4 h-4 text-zinc-400" />
					<span className="text-sm font-semibold text-white">Операции</span>
				</div>
				<table className="w-full text-sm">
					<thead>
						<tr className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wide">
							<th className="text-left px-4 py-3 font-semibold">Дата</th>
							<th className="text-left px-4 py-3 font-semibold">Операция</th>
							<th className="text-left px-4 py-3 font-semibold">Экземпляр</th>
							<th className="text-left px-4 py-3 font-semibold">Сотрудник</th>
							<th className="text-left px-4 py-3 font-semibold">Комментарий</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-zinc-100">
						{movements.length === 0 && (
							<tr>
								<td colSpan={5}>
									<EmptyState icon={History} text="Операций пока нет" />
								</td>
							</tr>
						)}
						{movements.map(movement => {
							const action = ACTION_LABELS[movement.action] ?? {
								label: movement.action,
								cls: 'bg-zinc-100 text-zinc-600'
							}
							return (
								<tr key={movement.id} className="hover:bg-zinc-50/70">
									<td className="px-4 py-3 text-zinc-500 whitespace-nowrap">
										{formatDate(movement.movedAt)}
									</td>
									<td className="px-4 py-3">
										<span
											className={cn(
												'inline-flex px-2.5 py-1 rounded-full text-xs font-semibold',
												action.cls
											)}
										>
											{action.label}
										</span>
									</td>
									<td className="px-4 py-3">
										<span className="font-medium text-zinc-800">
											{movement.Unit?.Item?.name ?? '—'}
										</span>
										{movement.Unit?.inventoryNumber && (
											<span className="text-xs text-zinc-400 ml-2 font-mono">
												инв. № {movement.Unit.inventoryNumber}
											</span>
										)}
									</td>
									<td className="px-4 py-3 text-zinc-600">
										{movement.Employee
											? `${movement.Employee.lastName} ${movement.Employee.firstName}`
											: '—'}
									</td>
									<td className="px-4 py-3 text-zinc-400">
										{movement.note ?? '—'}
									</td>
								</tr>
							)
						})}
					</tbody>
				</table>
			</div>
		</div>
	)
}
