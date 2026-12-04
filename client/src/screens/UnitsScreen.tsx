import { useCallback, useMemo, useState } from 'react'
import { ClipboardList } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { UnitAddForm } from '../components/units/UnitAddForm'
import { UnitFilters } from '../components/units/UnitFilters'
import type { UnitStatusFilter } from '../components/units/UnitFilters'
import { UnitRow } from '../components/units/UnitRow'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { EmployeeOption } from '../types'

interface Props {
	onError: (message: string) => void
}

export function UnitsScreen({ onError }: Props) {
	const fetcher = useCallback(async () => {
		const [units, items, categories, departments] = await Promise.all([
			api.units.list(),
			api.items.list(),
			api.categories.list(),
			api.departments.list()
		])
		const employees = await api.employees.list()
		const employeeOptions: EmployeeOption[] = employees.map(employee => ({
			...employee,
			departmentName:
				departments.find(d => d.id === employee.departmentId)?.name ?? ''
		}))
		return { units, items, categories, employees: employeeOptions, departments }
	}, [])

	const { data, load } = useCollection(fetcher, onError)
	const [filterEmployee, setFilterEmployee] = useState('')
	const [filterCategory, setFilterCategory] = useState('')
	const [filterStatus, setFilterStatus] = useState<UnitStatusFilter>('all')

	const units = data?.units ?? []
	const items = data?.items ?? []
	const categories = data?.categories ?? []
	const employees = data?.employees ?? []
	const departments = data?.departments ?? []

	const filteredUnits = useMemo(
		() =>
			units.filter(unit => {
				if (filterEmployee === 'free' && unit.isIssued) return false
				if (
					filterEmployee &&
					filterEmployee !== 'free' &&
					unit.issuedTo !== +filterEmployee
				)
					return false
				if (filterCategory && unit.Item?.categoryId !== +filterCategory) return false
				if (filterStatus === 'stock' && (unit.isIssued || unit.isWrittenOff)) return false
				if (filterStatus === 'issued' && !unit.isIssued) return false
				if (filterStatus === 'broken' && !unit.isBroken) return false
				if (filterStatus === 'writtenOff' && !unit.isWrittenOff) return false
				if (filterStatus === 'lost' && !unit.isLost) return false
				return true
			}),
		[units, filterEmployee, filterCategory, filterStatus]
	)

	const issued = units.filter(unit => unit.isIssued).length
	const broken = units.filter(unit => unit.isBroken).length
	const writtenOff = units.filter(unit => unit.isWrittenOff).length
	const lost = units.filter(unit => unit.isLost).length

	return (
		<div>
			<PageHeader
				title="Учёт"
				subtitle="Экземпляры техники: выдача, возврат, поломки и списания. Для товаров «по количеству» остаток на складе считается на странице «Товары» — выдача здесь списывает 1 шт."
			>
				<span className="badge !bg-emerald-50 !text-emerald-700">Свободные: {units.length - issued - writtenOff - lost}</span>
				<span className="badge !bg-blue-50 !text-blue-700">Выдано: {issued}</span>
				<span className="badge !bg-amber-50 !text-amber-700">Сломано: {broken}</span>
				<span className="badge !bg-red-50 !text-red-700">Списано: {writtenOff}</span>
				<span className="badge !bg-orange-50 !text-orange-700">Потеряно: {lost}</span>
			</PageHeader>

			<UnitAddForm
				items={items}
				departments={departments}
				employees={employees}
				onCreated={load}
				onError={onError}
			/>

			<UnitFilters
				employees={employees}
				categories={categories}
				filterEmployee={filterEmployee}
				filterCategory={filterCategory}
				filterStatus={filterStatus}
				filteredCount={filteredUnits.length}
				totalCount={units.length}
				onEmployeeChange={setFilterEmployee}
				onCategoryChange={setFilterCategory}
				onStatusChange={setFilterStatus}
				onReset={() => {
					setFilterEmployee('')
					setFilterCategory('')
					setFilterStatus('all')
				}}
			/>

			<div className="card overflow-hidden">
				<div className="bg-zinc-900 px-4 py-3 flex items-center gap-2">
					<ClipboardList className="w-4 h-4 text-zinc-400" />
					<span className="text-sm font-semibold text-white">Реестр техники</span>
					<span className="text-xs text-zinc-500 ml-auto">
						нажмите «Изменить», чтобы редактировать и выполнять операции
					</span>
				</div>
				<table className="w-full text-sm">
					<thead>
						<tr className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wide">
							<th className="text-left px-4 py-3 font-semibold">Товар</th>
							<th className="text-left px-4 py-3 font-semibold">Инв. №</th>
							<th className="text-left px-4 py-3 font-semibold">У кого / Где</th>
							<th className="text-left px-4 py-3 font-semibold">Статус</th>
							<th className="px-4 py-3 w-28"></th>
						</tr>
					</thead>
					<tbody className="divide-y divide-zinc-100">
						{filteredUnits.length === 0 && (
							<tr>
								<td colSpan={5}>
									<EmptyState icon={ClipboardList} text="Экземпляры не найдены" />
								</td>
							</tr>
						)}
						{filteredUnits.map((unit, i) => (
							<UnitRow
								key={unit.id}
								unit={unit}
								items={items}
								departments={departments}
								employees={employees}
								index={i}
								onChanged={load}
								onDeleted={load}
								onError={onError}
							/>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}
