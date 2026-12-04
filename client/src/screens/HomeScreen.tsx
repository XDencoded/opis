import { useCallback } from 'react'
import {
	Building2,
	Briefcase,
	ClipboardList,
	Tags,
	Users
} from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { DistributionBars } from '../components/home/DistributionBars'
import { HeroStats } from '../components/home/HeroStats'
import { RecentMovements } from '../components/home/RecentMovements'
import { StatGrid } from '../components/home/StatGrid'
import { TopHolders } from '../components/home/TopHolders'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { EmployeeOption } from '../types'

interface Props {
	onError: (message: string) => void
}

export function HomeScreen({ onError }: Props) {
	const fetcher = useCallback(async () => {
		const [departments, positions, categories, units, employees, movements] =
			await Promise.all([
				api.departments.list(),
				api.positions.list(),
				api.categories.list(),
				api.units.list(),
				api.employees.list(),
				api.movements.list()
			])
		const employeeOptions: EmployeeOption[] = employees.map(employee => ({
			...employee,
			departmentName:
				departments.find(d => d.id === employee.departmentId)?.name ?? ''
		}))
		return { departments, positions, categories, units, employeeOptions, movements }
	}, [])

	const { data } = useCollection(fetcher, onError)

	if (!data) return null

	const { departments, positions, categories, units, employeeOptions, movements } = data

	const issued = units.filter(unit => unit.issuedTo !== null).length
	const free = units.length - issued
	const broken = units.filter(unit => unit.isBroken).length
	const writtenOff = units.filter(unit => unit.isWrittenOff).length
	const lost = units.filter(unit => unit.isLost).length

	const stats = [
		{
			label: 'Отделы',
			value: departments.length,
			icon: Building2,
			accent: 'bg-blue-50 text-blue-600'
		},
		{
			label: 'Сотрудники',
			value: employeeOptions.length,
			icon: Users,
			accent: 'bg-emerald-50 text-emerald-600'
		},
		{
			label: 'Должности',
			value: positions.length,
			icon: Briefcase,
			accent: 'bg-violet-50 text-violet-600'
		},
		{
			label: 'Категории',
			value: categories.length,
			icon: Tags,
			accent: 'bg-amber-50 text-amber-600'
		},
		{
			label: 'Единицы техники',
			value: units.length,
			icon: ClipboardList,
			accent: 'bg-rose-50 text-rose-600'
		}
	]

	const employeeBars = departments.map(department => {
		const departmentEmployeeIds = new Set(
			employeeOptions
				.filter(employee => employee.departmentId === department.id)
				.map(employee => employee.id)
		)
		return {
			id: department.id,
			label: department.name,
			count: units.filter(
				unit => unit.issuedTo !== null && departmentEmployeeIds.has(unit.issuedTo)
			).length,
			total: Math.max(1, issued)
		}
	})

	const categoryBars = categories.map(category => ({
		id: category.id,
		label: category.name,
		count: units.filter(unit => unit.categoryId === category.id).length,
		total: Math.max(1, units.length)
	}))

	const holderCounts = new Map<number, number>()
	for (const unit of units) {
		if (unit.issuedTo === null) continue
		holderCounts.set(unit.issuedTo, (holderCounts.get(unit.issuedTo) ?? 0) + 1)
	}
	const topHolders = [...holderCounts.entries()]
		.map(([employeeId, count]) => ({
			employee: employeeOptions.find(employee => employee.id === employeeId),
			count
		}))
		.filter((entry): entry is { employee: EmployeeOption; count: number } =>
			Boolean(entry.employee)
		)
		.sort((a, b) => b.count - a.count)
		.slice(0, 5)

	return (
		<div>
			<PageHeader
				title="Главная"
				subtitle="Общая статистика складского учёта: техника, сотрудники и движения."
			/>
			<HeroStats
				total={units.length}
				issued={issued}
				free={free}
				broken={broken}
				writtenOff={writtenOff}
				lost={lost}
			/>
			<StatGrid stats={stats} />
			<div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
				<DistributionBars
					title="Техника по отделам (у сотрудников)"
					icon={Users}
					bars={employeeBars}
				/>
				<DistributionBars
					title="Техника по категориям"
					icon={Tags}
					bars={categoryBars}
				/>
				<TopHolders holders={topHolders} />
				<RecentMovements movements={movements.slice(0, 8)} />
			</div>
		</div>
	)
}
