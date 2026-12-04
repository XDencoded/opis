import { useCallback } from 'react'
import {
	Building2,
	Briefcase,
	Crown,
	Layers,
	Boxes,
	ClipboardList,
	Tags,
	Users
} from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { DistributionBars } from '../components/home/DistributionBars'
import { HeroStats } from '../components/home/HeroStats'
import { StatGrid } from '../components/home/StatGrid'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'

interface Props {
	onError: (message: string) => void
}

export function HomeScreen({ onError }: Props) {
	const fetcher = useCallback(async () => {
		const [departments, positions, categories, items, units] = await Promise.all([
			api.departments.list(),
			api.positions.list(),
			api.categories.list(),
			api.items.list(),
			api.units.list()
		])
		return { departments, positions, categories, items, units }
	}, [])

	const { data } = useCollection(fetcher, onError)

	if (!data) return null

	const { departments, positions, categories, items, units } = data
	const employeeCount = departments.reduce(
		(sum, d) => sum + (d._count?.Employees ?? 0),
		0
	)
	const issued = units.filter(unit => unit.isIssued).length
	const broken = units.filter(unit => unit.isBroken).length
	const writtenOff = units.filter(unit => unit.isWrittenOff).length
	const onBalance = units.length - writtenOff
	const writeOffPercent =
		units.length > 0 ? Math.round((writtenOff / units.length) * 100) : 0

	const stats = [
		{ label: 'Отделы', value: departments.length, icon: Building2, accent: 'bg-blue-50 text-blue-600' },
		{ label: 'Сотрудники', value: employeeCount, icon: Users, accent: 'bg-emerald-50 text-emerald-600' },
		{ label: 'Должности', value: positions.length, icon: Briefcase, accent: 'bg-violet-50 text-violet-600' },
		{ label: 'Категории', value: categories.length, icon: Tags, accent: 'bg-amber-50 text-amber-600' },
		{ label: 'Товары', value: items.length, icon: Layers, accent: 'bg-cyan-50 text-cyan-600' },
		{ label: 'Экземпляры', value: units.length, icon: ClipboardList, accent: 'bg-rose-50 text-rose-600' }
	]

	const employeeBars = departments.map(department => ({
		id: department.id,
		label: department.name,
		count: department._count?.Employees ?? 0,
		total: Math.max(1, employeeCount)
	}))

	const categoryBars = categories.map(category => ({
		id: category.id,
		label: category.name,
		count: units.filter(unit => unit.Item?.categoryId === category.id).length,
		total: Math.max(1, units.length)
	}))

	return (
		<div>
			<PageHeader title="Главная" subtitle="Общая статистика складского учёта." />
			<HeroStats
				total={units.length}
				onBalance={onBalance}
				writtenOff={writtenOff}
				writeOffPercent={writeOffPercent}
			/>
			<StatGrid stats={stats} />
			<div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
				<DistributionBars
					title="Сотрудники по отделам"
					icon={Users}
					bars={employeeBars}
				/>
				<DistributionBars
					title="Техника по категориям"
					icon={Tags}
					bars={categoryBars}
					footer={
						<div className="flex items-center gap-2">
							<Crown className="w-4 h-4 text-amber-500" />
							<span className="text-sm text-zinc-500">
								Выдано: {issued} · Сломано: {broken} · Комплекты собираются на
								странице «Комплекты» <Boxes className="inline w-3.5 h-3.5" />
							</span>
						</div>
					}
				/>
			</div>
		</div>
	)
}
