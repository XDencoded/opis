import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Package, Plus, SlidersHorizontal, Trash2 } from 'lucide-react'

import { api } from '../api'
import type { Category, Item, Worker, WriteOffStatus } from '../types'
import { cn } from '../utils/cn'

interface WorkerOption extends Worker {
	departmentName: string
}

interface Props {
	onError: (message: string) => void
}

export function ItemsPage({ onError }: Props) {
	const [items, setItems] = useState<Item[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [workers, setWorkers] = useState<WorkerOption[]>([])
	const [form, setForm] = useState({
		name: '',
		sku: '',
		description: '',
		categoryId: '',
		workerId: '',
		isOff: false
	})
	const [filterWorker, setFilterWorker] = useState('')
	const [filterCategory, setFilterCategory] = useState('')
	const [filterStatus, setFilterStatus] = useState<WriteOffStatus>('all')

	const load = useCallback(async () => {
		try {
			const [itemsData, categoriesData, departmentsData] = await Promise.all([
				api.items.list(),
				api.categories.list(),
				api.departments.list()
			])
			setItems(itemsData)
			setCategories(categoriesData)
			const workerLists = await Promise.all(
				departmentsData.map(async department => {
					const list = await api.departments.workers.list(department.id)
					return list.map(worker => ({
						...worker,
						departmentName: department.name
					}))
				})
			)
			setWorkers(workerLists.flat())
		} catch (e) {
			onError((e as Error).message)
		}
	}, [onError])

	useEffect(() => {
		load()
	}, [load])

	const filteredItems = useMemo(() => {
		return items.filter(item => {
			if (filterWorker === 'free' && item.workerId !== null) return false
			if (filterWorker && filterWorker !== 'free' && item.workerId !== +filterWorker)
				return false
			if (filterCategory && item.categoryId !== +filterCategory) return false
			if (filterStatus === 'onBalance' && item.isOff) return false
			if (filterStatus === 'writtenOff' && !item.isOff) return false
			return true
		})
	}, [items, filterWorker, filterCategory, filterStatus])

	const add = async () => {
		if (!form.name.trim() || !form.categoryId) return
		try {
			await api.items.create({
				name: form.name.trim(),
				sku: form.sku.trim() || undefined,
				description: form.description.trim() || undefined,
				categoryId: +form.categoryId,
				workerId: form.workerId ? +form.workerId : null,
				isOff: form.isOff
			})
			setForm({
				name: '',
				sku: '',
				description: '',
				categoryId: '',
				workerId: '',
				isOff: false
			})
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const assignWorker = async (item: Item, workerId: string) => {
		try {
			await api.items.update(item.id, { workerId: workerId ? +workerId : null })
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const toggleWriteOff = async (item: Item) => {
		try {
			await api.items.update(item.id, { isOff: !item.isOff })
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const remove = async (item: Item) => {
		if (!confirm(`Удалить товар «${item.name}»?`)) return
		try {
			await api.items.remove(item.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const workerLabel = (worker: WorkerOption) =>
		`${worker.lastName} ${worker.firstName} (${worker.departmentName})`

	return (
		<div>
			<header className="mb-6">
				<h1 className="text-2xl font-bold tracking-tight">Товары</h1>
				<p className="text-sm text-zinc-500 mt-0.5">
					Товары, категории и закрепление за сотрудниками.
				</p>
			</header>

			<div className="card p-4 mb-5">
				<div className="text-sm font-medium text-zinc-600 mb-3">Новый товар</div>
				<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
					<input
						className="input"
						value={form.name}
						placeholder="Название товара *"
						onChange={e => setForm({ ...form, name: e.target.value })}
					/>
					<input
						className="input"
						value={form.sku}
						placeholder="Артикул (SKU)"
						onChange={e => setForm({ ...form, sku: e.target.value })}
					/>
					<input
						className="input"
						value={form.description}
						placeholder="Описание"
						onChange={e => setForm({ ...form, description: e.target.value })}
					/>
					<select
						className="input"
						value={form.categoryId}
						onChange={e => setForm({ ...form, categoryId: e.target.value })}
					>
						<option value="">Категория *</option>
						{categories.map(category => (
							<option key={category.id} value={category.id}>
								{category.name}
							</option>
						))}
					</select>
					<select
						className="input"
						value={form.workerId}
						onChange={e => setForm({ ...form, workerId: e.target.value })}
					>
						<option value="">Свободен (без сотрудника)</option>
						{workers.map(worker => (
							<option key={worker.id} value={worker.id}>
								{workerLabel(worker)}
							</option>
						))}
					</select>
					<label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm cursor-pointer">
						<input
							type="checkbox"
							className="accent-zinc-900"
							checked={form.isOff}
							onChange={e => setForm({ ...form, isOff: e.target.checked })}
						/>
						Списан
					</label>
					<button className="btn btn-primary justify-center sm:col-span-2" onClick={add}>
						<Plus className="w-4 h-4" />
						Добавить товар
					</button>
				</div>
			</div>

			<div className="card p-3 mb-5 flex items-center gap-2 flex-wrap">
				<SlidersHorizontal className="w-4 h-4 text-zinc-400" />
				<select
					className="input"
					value={filterWorker}
					onChange={e => setFilterWorker(e.target.value)}
				>
					<option value="">Все сотрудники</option>
					<option value="free">Только свободные</option>
					{workers.map(worker => (
						<option key={worker.id} value={worker.id}>
							{workerLabel(worker)}
						</option>
					))}
				</select>
				<select
					className="input"
					value={filterCategory}
					onChange={e => setFilterCategory(e.target.value)}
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
					onChange={e => setFilterStatus(e.target.value as WriteOffStatus)}
				>
					<option value="all">Все товары</option>
					<option value="onBalance">На балансе</option>
					<option value="writtenOff">Списанные</option>
				</select>
				<span className="text-sm text-zinc-400 ml-auto">
					найдено: {filteredItems.length} из {items.length}
				</span>
			</div>

			<div className="card overflow-hidden">
				<table className="w-full text-sm">
					<thead>
						<tr className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wide">
							<th className="text-left px-4 py-3 font-semibold">Товар</th>
							<th className="text-left px-4 py-3 font-semibold">Артикул</th>
							<th className="text-left px-4 py-3 font-semibold">Категория</th>
							<th className="text-left px-4 py-3 font-semibold">У кого</th>
							<th className="text-left px-4 py-3 font-semibold">Статус</th>
							<th className="px-4 py-3"></th>
						</tr>
					</thead>
					<tbody className="divide-y divide-zinc-100">
						{filteredItems.length === 0 && (
							<tr>
								<td colSpan={6} className="text-center text-zinc-400 py-10">
									<Package className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
									Товары не найдены
								</td>
							</tr>
						)}
						{filteredItems.map((item, i) => (
							<motion.tr
								key={item.id}
								className={cn('hover:bg-zinc-50/70', item.isOff && 'text-zinc-400')}
								initial={{ opacity: 0, y: 6 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: i * 0.02, duration: 0.15 }}
							>
								<td className={cn('px-4 py-3 font-medium', item.isOff && 'line-through')}>
									{item.name}
								</td>
								<td className="px-4 py-3 text-zinc-400">{item.sku || '—'}</td>
								<td className="px-4 py-3">{item.Category?.name ?? '—'}</td>
								<td className="px-4 py-3">
									<select
										className="input"
										value={item.workerId ?? ''}
										onChange={e => assignWorker(item, e.target.value)}
									>
										<option value="">Свободен</option>
										{workers.map(worker => (
											<option key={worker.id} value={worker.id}>
												{workerLabel(worker)}
											</option>
										))}
									</select>
								</td>
								<td className="px-4 py-3">
									<label
										className={cn(
											'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer',
											item.isOff ? 'status-off' : 'status-on'
										)}
									>
										<input
											type="checkbox"
											className="accent-zinc-900"
											checked={item.isOff}
											onChange={() => toggleWriteOff(item)}
										/>
										{item.isOff ? 'Списан' : 'На балансе'}
									</label>
								</td>
								<td className="px-4 py-3 text-right">
									<button className="btn-icon hover:!bg-red-50 hover:!text-red-600" title="Удалить" onClick={() => remove(item)}>
										<Trash2 className="w-4 h-4" />
									</button>
								</td>
							</motion.tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}
