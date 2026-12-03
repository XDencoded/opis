import { SlidersHorizontal, X, Search } from 'lucide-react'

import type { Category, WriteOffStatus, WorkerOption } from '../../types'

interface ItemFiltersProps {
	workers: WorkerOption[]
	categories: Category[]
	filterWorker: string
	filterCategory: string
	filterStatus: WriteOffStatus
	filteredCount: number
	totalCount: number
	onWorkerChange: (value: string) => void
	onCategoryChange: (value: string) => void
	onStatusChange: (value: WriteOffStatus) => void
	onReset: () => void
}

export function ItemFilters({
	workers,
	categories,
	filterWorker,
	filterCategory,
	filterStatus,
	filteredCount,
	totalCount,
	onWorkerChange,
	onCategoryChange,
	onStatusChange,
	onReset
}: ItemFiltersProps) {
	const active = filterWorker !== '' || filterCategory !== '' || filterStatus !== 'all'

	return (
		<div className="card p-3 mb-5 flex items-center gap-2 flex-wrap">
			<SlidersHorizontal className="w-4 h-4 text-zinc-400 shrink-0" />
			<select
				className="input"
				value={filterWorker}
				onChange={e => onWorkerChange(e.target.value)}
			>
				<option value="">Все сотрудники</option>
				<option value="free">Только свободные</option>
				{workers.map(worker => (
					<option key={worker.id} value={worker.id}>
						{worker.lastName} {worker.firstName} ({worker.departmentName})
					</option>
				))}
			</select>
			<select
				className="input"
				value={filterCategory}
				onChange={e => onCategoryChange(e.target.value)}
			>
				<option value="">Все категории</option>
				{categories.map(category => (
					<option key={category.id} value={category.id}>
						{category.name}
					</option>
				))}
			</select>
			<select
				className="input"
				value={filterStatus}
				onChange={e => onStatusChange(e.target.value as WriteOffStatus)}
			>
				<option value="all">Все товары</option>
				<option value="onBalance">На балансе</option>
				<option value="writtenOff">Списанные</option>
			</select>
			{active && (
				<button className="btn btn-ghost !py-1.5" onClick={onReset}>
					<X className="w-3.5 h-3.5" />
					Сбросить
				</button>
			)}
			<span className="text-sm text-zinc-400 ml-auto flex items-center gap-1.5">
				<Search className="w-3.5 h-3.5" />
				{filteredCount} из {totalCount}
			</span>
		</div>
	)
}
