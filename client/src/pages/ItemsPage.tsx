import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
	Check,
	Hash,
	LayoutGrid,
	Package,
	Plus,
	Pencil,
	Search,
	SlidersHorizontal,
	Trash2,
	UserRound,
	X
} from 'lucide-react'

import { api } from '../api'
import type { Category, Item, Worker, WriteOffStatus } from '../types'
import { cn } from '../utils/cn'
import { getDepartmentColor } from '../utils/colors'

interface WorkerOption extends Worker {
	departmentName: string
	departmentId: number
}

interface Props {
	onError: (message: string) => void
}

const emptyForm = {
	name: '',
	sku: '',
	description: '',
	categoryId: '',
	workerId: '',
	isOff: false
}

export function ItemsPage({ onError }: Props) {
	const [items, setItems] = useState<Item[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [workers, setWorkers] = useState<WorkerOption[]>([])
	const [form, setForm] = useState(emptyForm)
	const [filterWorker, setFilterWorker] = useState('')
	const [filterCategory, setFilterCategory] = useState('')
	const [filterStatus, setFilterStatus] = useState<WriteOffStatus>('all')
	const [editingId, setEditingId] = useState<number | null>(null)
	const [editForm, setEditForm] = useState(emptyForm)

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
						departmentName: department.name,
						departmentId: department.id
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
			setForm(emptyForm)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const startEdit = (item: Item) => {
		setEditingId(item.id)
		setEditForm({
			name: item.name,
			sku: item.sku,
			description: item.description,
			categoryId: String(item.categoryId),
			workerId: item.workerId === null ? '' : String(item.workerId),
			isOff: item.isOff
		})
	}

	const cancelEdit = () => {
		setEditingId(null)
		setEditForm(emptyForm)
	}

	const saveEdit = async () => {
		if (editingId === null || !editForm.name.trim()) return
		try {
			await api.items.update(editingId, {
				name: editForm.name.trim(),
				sku: editForm.sku.trim(),
				description: editForm.description.trim(),
				categoryId: +editForm.categoryId,
				workerId: editForm.workerId ? +editForm.workerId : null,
				isOff: editForm.isOff
			})
			cancelEdit()
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const remove = async (item: Item) => {
		if (!confirm(`Удалить товар «${item.name}»?`)) return
		if (editingId === item.id) cancelEdit()
		try {
			await api.items.remove(item.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const resetFilters = () => {
		setFilterWorker('')
		setFilterCategory('')
		setFilterStatus('all')
	}

	const workerLabel = (worker: WorkerOption) =>
		`${worker.lastName} ${worker.firstName} (${worker.departmentName})`

	const filtersActive = filterWorker !== '' || filterCategory !== '' || filterStatus !== 'all'
	const onBalance = items.filter(item => !item.isOff).length
	const writtenOff = items.length - onBalance

	return (
		<div>
			<header className="mb-6 flex flex-wrap items-end justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold tracking-tight">Товары</h1>
					<p className="text-sm text-zinc-500 mt-0.5">
						Каталог товаров и закрепление за сотрудниками.
					</p>
				</div>
				<div className="flex gap-2">
					<span className="badge !bg-emerald-50 !text-emerald-700">
						На балансе: {onBalance}
					</span>
					<span className="badge !bg-red-50 !text-red-700">
						Списано: {writtenOff}
					</span>
				</div>
			</header>

			<div className="card p-4 mb-5">
				<div className="text-sm font-medium text-zinc-600 mb-3 flex items-center gap-2">
					<Plus className="w-4 h-4 text-zinc-400" />
					Новый товар
				</div>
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
					<button
						className="btn btn-primary justify-center sm:col-span-2 disabled:opacity-40 disabled:cursor-not-allowed"
						disabled={!form.name.trim() || !form.categoryId}
						onClick={add}
					>
						<Plus className="w-4 h-4" />
						Добавить товар
					</button>
				</div>
			</div>

			<div className="card p-3 mb-5 flex items-center gap-2 flex-wrap">
				<SlidersHorizontal className="w-4 h-4 text-zinc-400 shrink-0" />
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
				{filtersActive && (
					<button className="btn btn-ghost !py-1.5" onClick={resetFilters}>
						<X className="w-3.5 h-3.5" />
						Сбросить
					</button>
				)}
				<span className="text-sm text-zinc-400 ml-auto flex items-center gap-1.5">
					<Search className="w-3.5 h-3.5" />
					{filteredItems.length} из {items.length}
				</span>
			</div>

			<div className="card overflow-hidden">
				<div className="bg-zinc-900 px-4 py-3 flex items-center gap-2">
					<LayoutGrid className="w-4 h-4 text-zinc-400" />
					<span className="text-sm font-semibold text-white">Каталог товаров</span>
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
							<th className="text-left px-4 py-3 font-semibold">Статус</th>
							<th className="px-4 py-3 w-28"></th>
						</tr>
					</thead>
					<tbody className="divide-y divide-zinc-100">
						{filteredItems.length === 0 && (
							<tr>
								<td colSpan={6} className="text-center text-zinc-400 py-12">
									<Package className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
									Товары не найдены
								</td>
							</tr>
						)}
						{filteredItems.map((item, i) => {
							const editing = editingId === item.id
							const itemColor = getDepartmentColor(item.categoryId)
							const itemWorker = workers.find(w => w.id === item.workerId)
							const workerColor = itemWorker
								? getDepartmentColor(itemWorker.departmentId)
								: null
							return (
								<motion.tr
									key={item.id}
									className={cn(
										'transition-colors',
										editing
											? 'bg-blue-50/50 ring-2 ring-inset ring-blue-400'
											: cn(
													'hover:bg-zinc-50/70',
													item.isOff && 'bg-zinc-50/40 text-zinc-400'
												)
									)}
									initial={{ opacity: 0, y: 6 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: Math.min(i * 0.02, 0.3), duration: 0.15 }}
									layout
								>
									<td className="px-4 py-3">
										{editing ? (
											<div className="flex flex-col gap-1.5">
												<input
													className="input min-w-44"
													value={editForm.name}
													placeholder="Название"
													onChange={e =>
														setEditForm({ ...editForm, name: e.target.value })
													}
												/>
												<input
													className="input min-w-44"
													value={editForm.description}
													placeholder="Описание"
													onChange={e =>
														setEditForm({ ...editForm, description: e.target.value })
													}
												/>
											</div>
										) : (
											<div className="flex items-center gap-2.5">
												<span
													className={`w-1.5 h-8 rounded-full shrink-0 ${itemColor.bar}`}
												/>
												<div className="min-w-0">
													<div
														className={cn(
															'font-semibold text-zinc-900 truncate max-w-64',
															item.isOff && 'line-through text-zinc-400'
														)}
													>
														{item.name}
													</div>
													{item.description && (
														<div className="text-xs text-zinc-400 truncate max-w-64">
															{item.description}
														</div>
													)}
												</div>
											</div>
										)}
									</td>
									<td className="px-4 py-3">
										{editing ? (
											<input
												className="input w-28"
												value={editForm.sku}
												placeholder="SKU"
												onChange={e =>
													setEditForm({ ...editForm, sku: e.target.value })
												}
											/>
										) : item.sku ? (
											<span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-500 bg-zinc-100 rounded px-1.5 py-0.5">
												<Hash className="w-3 h-3" />
												{item.sku}
											</span>
										) : (
											<span className="text-zinc-300">—</span>
										)}
									</td>
									<td className="px-4 py-3">
										{editing ? (
											<select
												className="input min-w-36"
												value={editForm.categoryId}
												onChange={e =>
													setEditForm({ ...editForm, categoryId: e.target.value })
												}
											>
												<option value="">Категория *</option>
												{categories.map(category => (
													<option key={category.id} value={category.id}>
														{category.name}
													</option>
												))}
											</select>
										) : (
											<span
												className={cn(
													'badge border',
													itemColor.badge,
													item.isOff && 'opacity-60'
												)}
											>
												{item.Category?.name ?? '—'}
											</span>
										)}
									</td>
									<td className="px-4 py-3">
										{editing ? (
											<select
												className="input min-w-52"
												value={editForm.workerId}
												onChange={e =>
													setEditForm({ ...editForm, workerId: e.target.value })
												}
											>
												<option value="">Свободен</option>
												{workers.map(worker => (
													<option key={worker.id} value={worker.id}>
														{workerLabel(worker)}
													</option>
												))}
											</select>
										) : itemWorker ? (
											<span className="inline-flex items-center gap-2">
												<span
													className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${workerColor?.avatar}`}
												>
													{itemWorker.lastName[0]}
													{itemWorker.firstName[0]}
												</span>
												<span className="text-zinc-600 truncate max-w-48">
													{itemWorker.lastName} {itemWorker.firstName}
												</span>
											</span>
										) : (
											<span className="inline-flex items-center gap-1.5 text-zinc-400">
												<UserRound className="w-3.5 h-3.5" />
												Свободен
											</span>
										)}
									</td>
									<td className="px-4 py-3">
										{editing ? (
											<label
												className={cn(
													'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer border',
													editForm.isOff ? 'status-off' : 'status-on'
												)}
											>
												<input
													type="checkbox"
													className="accent-zinc-900"
													checked={editForm.isOff}
													onChange={e =>
														setEditForm({ ...editForm, isOff: e.target.checked })
													}
												/>
												{editForm.isOff ? 'Списан' : 'На балансе'}
											</label>
										) : (
											<span
												className={cn(
													'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
													item.isOff ? 'status-off' : 'status-on'
												)}
											>
												<span
													className={cn(
														'w-1.5 h-1.5 rounded-full',
														item.isOff ? 'bg-red-500' : 'bg-emerald-500'
													)}
												/>
												{item.isOff ? 'Списан' : 'На балансе'}
											</span>
										)}
									</td>
									<td className="px-4 py-3">
										<div className="flex items-center justify-end gap-1">
											{editing ? (
												<>
													<button
														className="btn-icon !p-1.5 bg-emerald-600 !text-white hover:!bg-emerald-700 rounded-lg"
														title="Сохранить"
														disabled={!editForm.name.trim() || !editForm.categoryId}
														onClick={saveEdit}
													>
														<Check className="w-4 h-4" />
													</button>
													<button
														className="btn-icon !p-1.5 hover:!bg-zinc-200 rounded-lg"
														title="Отмена"
														onClick={cancelEdit}
													>
														<X className="w-4 h-4" />
													</button>
												</>
											) : (
												<>
													<button
														className="btn-icon !p-1.5 hover:!bg-blue-50 hover:!text-blue-600 rounded-lg"
														title="Изменить"
														onClick={() => startEdit(item)}
													>
														<Pencil className="w-4 h-4" />
													</button>
													<button
														className="btn-icon !p-1.5 hover:!bg-red-50 hover:!text-red-600 rounded-lg"
														title="Удалить"
														onClick={() => remove(item)}
													>
														<Trash2 className="w-4 h-4" />
													</button>
												</>
											)}
										</div>
									</td>
								</motion.tr>
							)
						})}
					</tbody>
				</table>
			</div>
		</div>
	)
}
