import { useCallback } from 'react'
import {
	Building2,
	Briefcase,
	ClipboardList,
	Tags,
	Users,
	BarChart3
} from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { DistributionDonut } from '../components/home/DistributionDonut'
import type { Slice } from '../components/home/DistributionDonut'
import { HeroStats } from '../components/home/HeroStats'
import { KpiRow } from '../components/home/KpiRow'
import { RatingBars } from '../components/home/RatingBars'
import { RecentMovements } from '../components/home/RecentMovements'
import { StatGrid } from '../components/home/StatGrid'
import { TopHolders } from '../components/home/TopHolders'
import { ReceiptsTrend } from '../components/home/ReceiptsTrend'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { EmployeeOption } from '../types'

const PALETTE = [
	'#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899',
	'#84cc16', '#f97316', '#14b8a6', '#a855f7', '#ef4444', '#eab308',
	'#22c55e', '#6366f1', '#d946ef', '#0ea5e9', '#f43f5e'
]

const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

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

	const total = units.length
	const issued = units.filter(unit => unit.issuedTo !== null).length
	const free = total - issued
	const broken = units.filter(unit => unit.isBroken).length
	const writtenOff = units.filter(unit => unit.isWrittenOff).length
	const lost = units.filter(unit => unit.isLost).length
	const withInventoryNumber = units.filter(unit => unit.inventoryNumber).length

	const employeeCount = employeeOptions.length
	const holders = employeeOptions.filter(employee =>
		units.some(unit => unit.issuedTo === employee.id)
	)
	const avgPerEmployee =
		employeeCount > 0 ? (issued / employeeCount).toFixed(1) : '0'

	const pct = (part: number) => (total > 0 ? Math.round((part / total) * 100) : 0)

	const kpis = [
		{
			label: 'С инвентарным номером',
			value: String(withInventoryNumber),
			hint: `${pct(withInventoryNumber)}% техники учтено по номерам`,
			icon: Tags,
			accent: 'bg-cyan-50 text-cyan-600',
			barCls: 'bg-cyan-500',
			bar: pct(withInventoryNumber)
		},
		{
			label: 'Среднее на сотрудника',
			value: avgPerEmployee,
			hint: 'единиц техники на человека',
			icon: Users,
			accent: 'bg-violet-50 text-violet-600'
		},
		{
			label: 'Сотрудников с техникой',
			value: `${holders.length} / ${employeeCount}`,
			hint:
				employeeCount > 0
					? `${Math.round((holders.length / employeeCount) * 100)}% сотрудников закреплены`
					: 'нет сотрудников',
			icon: Users,
			accent: 'bg-emerald-50 text-emerald-600',
			barCls: 'bg-emerald-500',
			bar: employeeCount > 0 ? (holders.length / employeeCount) * 100 : 0
		},
		{
			label: 'Свободных единиц',
			value: String(free),
			hint: `${pct(free)}% не закреплено ни за кем`,
			icon: ClipboardList,
			accent: 'bg-blue-50 text-blue-600',
			barCls: 'bg-blue-500',
			bar: pct(free)
		},
		{
			label: 'Убыль',
			value: String(writtenOff + lost),
			hint: `${pct(writtenOff + lost)}% (списано + потеряно)`,
			icon: BarChart3,
			accent: 'bg-red-50 text-red-600',
			barCls: 'bg-red-500',
			bar: pct(writtenOff + lost)
		}
	]

	const stats = [
		{
			label: 'Отделы',
			value: departments.length,
			icon: Building2,
			accent: 'bg-blue-50 text-blue-600'
		},
		{
			label: 'Сотрудники',
			value: employeeCount,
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
			value: total,
			icon: ClipboardList,
			accent: 'bg-rose-50 text-rose-600'
		}
	]

	const statusSlices: Slice[] = [
		{ name: 'Свободна', value: 0, color: '#10b981' },
		{ name: 'Выдана', value: 0, color: '#3b82f6' },
		{ name: 'Сломана', value: 0, color: '#f59e0b' },
		{ name: 'Списана', value: 0, color: '#ef4444' },
		{ name: 'Потеряна', value: 0, color: '#f97316' }
	]
	for (const unit of units) {
		if (unit.isWrittenOff) statusSlices[3].value++
		else if (unit.isLost) statusSlices[4].value++
		else if (unit.isBroken) statusSlices[2].value++
		else if (unit.issuedTo !== null) statusSlices[1].value++
		else statusSlices[0].value++
	}

	const categorySlices: Slice[] = categories
		.map((category, i) => ({
			name: category.name,
			value: units.filter(unit => unit.categoryId === category.id).length,
			color: PALETTE[i % PALETTE.length]
		}))
		.filter(slice => slice.value > 0)
		.sort((a, b) => b.value - a.value)

	const departmentSlices: Slice[] = departments
		.map((department, i) => {
			const departmentEmployeeIds = new Set(
				employeeOptions
					.filter(employee => employee.departmentId === department.id)
					.map(employee => employee.id)
			)
			return {
				name: department.name,
				value: units.filter(
					unit => unit.issuedTo !== null && departmentEmployeeIds.has(unit.issuedTo)
				).length,
				color: PALETTE[i % PALETTE.length]
			}
		})
		.filter(slice => slice.value > 0)
		.sort((a, b) => b.value - a.value)

	const monthsBack = 5
	const now = new Date()
	const trendData: { month: string; count: number }[] = []
	for (let offset = monthsBack; offset >= 0; offset--) {
		const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
		const next = new Date(date.getFullYear(), date.getMonth() + 1, 1)
		const count = units.filter(unit => {
			const created = new Date(unit.createdAt)
			return created >= date && created < next
		}).length
		trendData.push({ month: MONTHS_SHORT[date.getMonth()], count })
	}

	const categoryRating = categorySlices.slice(0, 10).map(slice => ({
		name: slice.name,
		value: slice.value,
		color: slice.color
	}))

	const departmentRating = departmentSlices.map(slice => ({
		name: slice.name,
		value: slice.value,
		color: slice.color
	}))

	const topHolders = employeeOptions
		.map(employee => ({
			employee,
			count: units.filter(unit => unit.issuedTo === employee.id).length
		}))
		.filter(entry => entry.count > 0)
		.sort((a, b) => b.count - a.count)
		.slice(0, 5)

	return (
		<div>
			<PageHeader
				title="Главная"
				subtitle="Полная аналитика складского учёта: техника, сотрудники, движения и характеристики."
			/>
			<HeroStats
				total={total}
				issued={issued}
				free={free}
				broken={broken}
				writtenOff={writtenOff}
				lost={lost}
			/>
			<KpiRow kpis={kpis} />
			<StatGrid stats={stats} />
			<div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start mb-5">
				<DistributionDonut
					statusSlices={statusSlices}
					categorySlices={categorySlices}
					departmentSlices={departmentSlices}
					total={total}
				/>
				<ReceiptsTrend data={trendData} />
			</div>
			<div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start mb-5">
				<RatingBars
					title="Рейтинг категорий"
					icon={Tags}
					data={categoryRating}
				/>
				<RatingBars
					title="Техника по отделам"
					icon={Building2}
					data={departmentRating}
				/>
			</div>
			<div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
				<TopHolders holders={topHolders} />
				<RecentMovements movements={movements.slice(0, 8)} />
			</div>
		</div>
	)
}
