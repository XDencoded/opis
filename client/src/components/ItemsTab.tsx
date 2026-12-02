import { useCallback, useEffect, useMemo, useState } from 'react'

import { api } from '../api'
import type { Category, Item, Worker, WriteOffStatus } from '../types'

interface WorkerOption extends Worker {
	departmentName: string
}

export function ItemsTab({ onError }: { onError: (message: string) => void }) {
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
					return list.map(worker => ({ ...worker, departmentName: department.name }))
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
			if (filterWorker && filterWorker !== 'free' && item.workerId !== +filterWorker) return false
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
			setForm({ name: '', sku: '', description: '', categoryId: '', workerId: '', isOff: false })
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
			<div className="form-grid">
				<input
					value={form.name}
					placeholder="Название товара *"
					onChange={e => setForm({ ...form, name: e.target.value })}
				/>
				<input
					value={form.sku}
					placeholder="Артикул (SKU)"
					onChange={e => setForm({ ...form, sku: e.target.value })}
				/>
				<input
					value={form.description}
					placeholder="Описание"
					onChange={e => setForm({ ...form, description: e.target.value })}
				/>
				<select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}>
					<option value="">Категория *</option>
					{categories.map(category => (
						<option key={category.id} value={category.id}>
							{category.name}
						</option>
					))}
				</select>
				<select value={form.workerId} onChange={e => setForm({ ...form, workerId: e.target.value })}>
					<option value="">Свободен (без работника)</option>
					{workers.map(worker => (
						<option key={worker.id} value={worker.id}>
							{workerLabel(worker)}
						</option>
					))}
				</select>
				<label className="checkbox">
					<input
						type="checkbox"
						checked={form.isOff}
						onChange={e => setForm({ ...form, isOff: e.target.checked })}
					/>
					Списан
				</label>
				<button className="primary" onClick={add}>
					Добавить товар
				</button>
			</div>

			<div className="filters">
				<span className="muted">Фильтры:</span>
				<select value={filterWorker} onChange={e => setFilterWorker(e.target.value)}>
					<option value="">Все сотрудники</option>
					<option value="free">Только свободные</option>
					{workers.map(worker => (
						<option key={worker.id} value={worker.id}>
							{workerLabel(worker)}
						</option>
					))}
				</select>
				<select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
					<option value="">Все категории</option>
					{categories.map(category => (
						<option key={category.id} value={category.id}>
							{category.name}
						</option>
					))}
				</select>
				<select
					value={filterStatus}
					onChange={e => setFilterStatus(e.target.value as WriteOffStatus)}
				>
					<option value="all">Все товары</option>
					<option value="onBalance">На балансе</option>
					<option value="writtenOff">Списанные</option>
				</select>
				<span className="muted">
					найдено: {filteredItems.length} из {items.length}
				</span>
			</div>

			<table>
				<thead>
					<tr>
						<th>Товар</th>
						<th>Артикул</th>
						<th>Категория</th>
						<th>У кого</th>
						<th>Статус</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{filteredItems.length === 0 && (
						<tr>
							<td colSpan={6} className="muted empty-row">
								Товары не найдены
							</td>
						</tr>
					)}
					{filteredItems.map(item => (
						<tr key={item.id} className={item.isOff ? 'written-off' : ''}>
							<td>{item.name}</td>
							<td className="muted">{item.sku || '—'}</td>
							<td>{item.Category?.name ?? '—'}</td>
							<td>
								<select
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
							<td>
								<label className={`status ${item.isOff ? 'off' : 'on'}`}>
									<input
										type="checkbox"
										checked={item.isOff}
										onChange={() => toggleWriteOff(item)}
									/>
									{item.isOff ? 'Списан' : 'На балансе'}
								</label>
							</td>
							<td>
								<button className="danger" onClick={() => remove(item)}>
									Удалить
								</button>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
