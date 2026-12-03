import { useCallback, useMemo, useState } from 'react'
import { ClipboardList } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { QuickAddForm } from '../components/items/QuickAddForm'
import { ItemFilters } from '../components/items/ItemFilters'
import { ItemRow } from '../components/items/ItemRow'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { WriteOffStatus, WorkerOption } from '../types'

interface Props {
	onError: (message: string) => void
}

export function ItemsScreen({ onError }: Props) {
	const fetcher = useCallback(async () => {
		const [items, products, categories, departments] = await Promise.all([
			api.items.list(),
			api.products.list(),
			api.categories.list(),
			api.departments.list()
		])
		const workerLists = await Promise.all(
			departments.map(async department => {
				const list = await api.departments.workers.list(department.id)
				return list.map(worker => ({
					...worker,
					departmentId: department.id,
					departmentName: department.name
				}))
			})
		)
		return { items, products, categories, workers: workerLists.flat() }
	}, [])

	const { data, load } = useCollection(fetcher, onError)
	const [filterWorker, setFilterWorker] = useState('')
	const [filterCategory, setFilterCategory] = useState('')
	const [filterStatus, setFilterStatus] = useState<WriteOffStatus>('all')

	const items = data?.items ?? []
	const products = data?.products ?? []
	const categories = data?.categories ?? []
	const workers: WorkerOption[] = data?.workers ?? []

	const filteredItems = useMemo(
		() =>
			items.filter(item => {
				if (filterWorker === 'free' && item.workerId !== null) return false
				if (filterWorker && filterWorker !== 'free' && item.workerId !== +filterWorker)
					return false
				if (filterCategory && item.Product?.categoryId !== +filterCategory) return false
				if (filterStatus === 'onBalance' && item.isOff) return false
				if (filterStatus === 'writtenOff' && !item.isOff) return false
				return true
			}),
		[items, filterWorker, filterCategory, filterStatus]
	)

	const onBalance = items.filter(item => !item.isOff).length
	const writtenOff = items.length - onBalance

	return (
		<div>
			<PageHeader
				title="Учёт"
				subtitle="Единицы оборудования, закрепление и ответственные."
			>
				<span className="badge !bg-emerald-50 !text-emerald-700">
					На балансе: {onBalance}
				</span>
				<span className="badge !bg-red-50 !text-red-700">Списано: {writtenOff}</span>
			</PageHeader>

			<QuickAddForm
				categories={categories}
				workers={workers}
				onCreated={load}
				onError={onError}
			/>

			<ItemFilters
				workers={workers}
				categories={categories}
				filterWorker={filterWorker}
				filterCategory={filterCategory}
				filterStatus={filterStatus}
				filteredCount={filteredItems.length}
				totalCount={items.length}
				onWorkerChange={setFilterWorker}
				onCategoryChange={setFilterCategory}
				onStatusChange={setFilterStatus}
				onReset={() => {
					setFilterWorker('')
					setFilterCategory('')
					setFilterStatus('all')
				}}
			/>

			<div className="card overflow-hidden">
				<div className="bg-zinc-900 px-4 py-3 flex items-center gap-2">
					<ClipboardList className="w-4 h-4 text-zinc-400" />
					<span className="text-sm font-semibold text-white">Реестр оборудования</span>
					<span className="text-xs text-zinc-500 ml-auto">
						нажмите «Изменить», чтобы отредактировать позицию
					</span>
				</div>
				<table className="w-full text-sm">
					<thead>
						<tr className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wide">
							<th className="text-left px-4 py-3 font-semibold">Товар</th>
							<th className="text-left px-4 py-3 font-semibold">Артикул</th>
							<th className="text-left px-4 py-3 font-semibold">Категория</th>
							<th className="text-left px-4 py-3 font-semibold">У кого</th>
							<th className="text-left px-4 py-3 font-semibold">Ответственный</th>
							<th className="text-left px-4 py-3 font-semibold">Статус</th>
							<th className="px-4 py-3 w-28"></th>
						</tr>
					</thead>
					<tbody className="divide-y divide-zinc-100">
						{filteredItems.length === 0 && (
							<tr>
								<td colSpan={7}>
									<EmptyState icon={ClipboardList} text="Товары не найдены" />
								</td>
							</tr>
						)}
						{filteredItems.map((item, i) => (
							<ItemRow
								key={item.id}
								item={item}
								products={products}
								workers={workers}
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
