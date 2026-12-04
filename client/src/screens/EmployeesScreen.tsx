import { useCallback, useEffect, useState } from 'react'
import { UserRound, Users } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmployeeForm } from '../components/employees/EmployeeForm'
import { EmployeeRow } from '../components/employees/EmployeeRow'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Department, EmployeeOption, Position } from '../types'
import { cn } from '../lib/cn'
import { getDepartmentColor } from '../lib/colors'

interface Props {
	onError: (message: string) => void
}

export function EmployeesScreen({ onError }: Props) {
	const [departments, setDepartments] = useState<Department[]>([])
	const [positions, setPositions] = useState<Position[]>([])
	const [selected, setSelected] = useState<number | null>(null)
	const [employees, setEmployees] = useState<EmployeeOption[]>([])

	const fetcher = useCallback(async () => {
		const [departmentsData, positionsData] = await Promise.all([
			api.departments.list(),
			api.positions.list()
		])
		return { departments: departmentsData, positions: positionsData }
	}, [])

	const { data } = useCollection(fetcher, onError)

	useEffect(() => {
		if (data) {
			setDepartments(data.departments)
			setPositions(data.positions)
		}
	}, [data])

	const refreshCounts = useCallback(async () => {
		setDepartments(await api.departments.list())
	}, [])

	const openDepartment = useCallback(
		async (departmentId: number) => {
			setSelected(departmentId)
			try {
				const list = await api.employees.list(departmentId)
				const departmentName =
					departments.find(d => d.id === departmentId)?.name ?? ''
				setEmployees(
					list.map(employee => ({
						...employee,
						departmentId,
						departmentName
					}))
				)
			} catch (e) {
				onError((e as Error).message)
			}
		},
		[departments, onError]
	)

	const onChanged = (updated: EmployeeOption) => {
		setEmployees(employees.map(e => (e.id === updated.id ? updated : e)))
	}

	const onRemoved = (employee: EmployeeOption) => {
		setEmployees(employees.filter(e => e.id !== employee.id))
		refreshCounts().catch(() => undefined)
	}

	const selectedDepartment = departments.find(d => d.id === selected)
	const selectedColor = selectedDepartment
		? getDepartmentColor(selectedDepartment.id)
		: null

	return (
		<div>
			<PageHeader
				title="Сотрудники"
				subtitle="Выберите отдел слева и заполните его сотрудников. Корона — метка руководителя."
			/>

			<div className="grid grid-cols-1 lg:grid-cols-[300px,1fr] gap-5 items-start">
				<div className="card p-3">
					<div className="px-2 py-1.5 text-xs font-semibold text-zinc-400 uppercase tracking-wide">
						Отделы
					</div>
					<div className="flex flex-col gap-1">
						{departments.map(department => {
							const color = getDepartmentColor(department.id)
							return (
								<button
									key={department.id}
									className={cn(
										'flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors text-left cursor-pointer',
										selected === department.id
											? 'bg-zinc-900 text-white'
											: 'text-zinc-700 hover:bg-zinc-100'
									)}
									onClick={() => openDepartment(department.id)}
								>
									<span className="flex items-center gap-2 min-w-0">
										<span
											className={cn(
												'w-2.5 h-2.5 rounded-full shrink-0',
												selected === department.id ? color.bar : color.dot
											)}
										/>
										<span className="truncate">{department.name}</span>
									</span>
									<span
										className={cn(
											'text-xs px-2 py-0.5 rounded-full shrink-0',
											selected === department.id
												? 'bg-white/15 text-white'
												: 'bg-zinc-100 text-zinc-500'
										)}
									>
										{department._count?.Employees ?? 0}
									</span>
								</button>
							)
						})}
						{departments.length === 0 && (
							<p className="px-3 py-2 text-sm text-zinc-400">
								Сначала создайте отдел на странице «Отделы»
							</p>
						)}
					</div>
				</div>

				<div>
					{selectedDepartment && selectedColor ? (
						<div className="card p-5">
							<div className="flex items-center gap-2 mb-4">
								<span className={`w-3 h-3 rounded-full ${selectedColor.dot}`} />
								<h2 className="font-semibold">{selectedDepartment.name}</h2>
								<span className="text-sm text-zinc-400">· {employees.length} чел.</span>
							</div>

							{employees.length === 0 ? (
								<div className="text-center text-zinc-500 py-8">
									<UserRound className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
									В этом отделе пока нет сотрудников
								</div>
							) : (
								<ul className="flex flex-col gap-2 mb-5">
									{employees.map((employee, i) => (
										<EmployeeRow
											key={employee.id}
											employee={employee}
											positions={positions}
												departments={departments}
											index={i}
											onChanged={onChanged}
											onRemoved={onRemoved}
											onError={onError}
										/>
									))}
								</ul>
							)}

							<EmployeeForm
								departmentId={selectedDepartment.id}
								positions={positions}
								onCreated={() => {
									openDepartment(selectedDepartment.id).then(refreshCounts)
								}}
								onError={onError}
							/>
						</div>
					) : (
						<div className="card p-10 text-center text-zinc-500">
							<Users className="w-8 h-8 mx-auto mb-3 text-zinc-300" />
							Выберите отдел слева
						</div>
					)}
				</div>
			</div>
		</div>
	)
}
