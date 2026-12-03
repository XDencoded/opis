import { useCallback } from 'react'
import { Building2, Briefcase, Crown, Layers, Package, Tags, Users } from 'lucide-react'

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
		const [departments, posts, categories, products, items] = await Promise.all([
			api.departments.list(),
			api.posts.list(),
			api.categories.list(),
			api.products.list(),
			api.items.list()
		])
		return { departments, posts, categories, products, items }
	}, [])

	const { data } = useCollection(fetcher, onError)

	if (!data) return null

	const { departments, posts, categories, products, items } = data
	const workerCount = departments.reduce((sum, d) => sum + (d._count?.Workers ?? 0), 0)
	const writtenOff = items.filter(item => item.isOff).length
	const onBalance = items.length - writtenOff
	const writeOffPercent =
		items.length > 0 ? Math.round((writtenOff / items.length) * 100) : 0

	const stats = [
		{ label: 'Отделы', value: departments.length, icon: Building2, accent: 'bg-blue-50 text-blue-600' },
		{ label: 'Сотрудники', value: workerCount, icon: Users, accent: 'bg-emerald-50 text-emerald-600' },
		{ label: 'Должности', value: posts.length, icon: Briefcase, accent: 'bg-violet-50 text-violet-600' },
		{ label: 'Категории', value: categories.length, icon: Tags, accent: 'bg-amber-50 text-amber-600' },
		{ label: 'Товары', value: products.length, icon: Package, accent: 'bg-cyan-50 text-cyan-600' },
		{ label: 'Единиц', value: items.length, icon: Layers, accent: 'bg-rose-50 text-rose-600' }
	]

	const workerBars = departments.map(department => ({
		id: department.id,
		label: department.name,
		count: department._count?.Workers ?? 0,
		total: Math.max(1, workerCount)
	}))

	const categoryBars = categories.map(category => ({
		id: category.id,
		label: category.name,
		count: products.filter(p => p.categoryId === category.id).length,
		total: Math.max(1, products.length)
	}))

	return (
		<div>
			<PageHeader title="Главная" subtitle="Общая статистика складского учёта." />
			<HeroStats
				total={items.length}
				onBalance={onBalance}
				writtenOff={writtenOff}
				writeOffPercent={writeOffPercent}
			/>
			<StatGrid stats={stats} />
			<div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
				<DistributionBars
					title="Сотрудники по отделам"
					icon={Users}
					bars={workerBars}
				/>
				<DistributionBars
					title="Товары по категориям"
					icon={Tags}
					bars={categoryBars}
					footer={
						<div className="flex items-center gap-2">
							<Crown className="w-4 h-4 text-amber-500" />
							<span className="text-sm text-zinc-500">
								Руководителей отмечает корона — включается на странице «Сотрудники»
							</span>
						</div>
					}
				/>
			</div>
		</div>
	)
}
