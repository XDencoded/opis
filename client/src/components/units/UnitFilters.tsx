import { SlidersHorizontal, X, Search } from 'lucide-react'

import type { Category, EmployeeOption } from '../../types'

export type UnitStatusFilter =
		| 'all'
		| 'stock'
		| 'issued'
		| 'broken'
		| 'writtenOff'
		| 'lost'

interface UnitFiltersProps {
	employees: EmployeeOption[]
	categories: Category[]
	filterEmployee: string
	filterCategory: string
	filterStatus: UnitStatusFilter
	filteredCount: number
	totalCount: number
	onEmployeeChange: (value: string) => void
	onCategoryChange: (value: string) => void
	onStatusChange: (value: UnitStatusFilter) => void
	onReset: () => void
}

export function UnitFilters({
	employees,
	categories,
	filterEmployee,
	filterCategory,
	filterStatus,
	filteredCount,
	totalCount,
	onEmployeeChange,
	onCategoryChange,
	onStatusChange,
	onReset
}: UnitFiltersProps) {
	const active =
		filterEmployee !== '' || filterCategory !== '' || filterStatus !== 'all'

	return (
		<div className="card p-3 mb-5 flex items-center gap-2 flex-wrap">
			<SlidersHorizontal className="w-4 h-4 text-zinc-400 shrink-0" />
			<select
				className="input"
				value={filterEmployee}
				onChange={e => onEmployeeChange(e.target.value)}
			>
				<option value="">Все сотрудники</option>
				<option value="free">Только на складе</option>
				{employees.map(employee => (
					<option key={employee.id} value={employee.id}>
						{employee.lastName} {employee.firstName} ({employee.departmentName})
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
				onChange={e => onStatusChange(e.target.value as UnitStatusFilter)}
			>
				<option value="all">Все статусы</option>
				<option value="stock">На складе</option>
				<option value="issued">Выданы</option>
				<option value="broken">Сломаны</option>
				<option value="writtenOff">Списанные</option>
				<option value="lost">Потерянные</option>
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
