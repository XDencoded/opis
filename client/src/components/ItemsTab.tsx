import { useCallback, useEffect, useState } from 'react'

import { api } from '../api'
import type { Category, Item, Worker } from '../types'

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
		workerId: ''
	})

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

	const add = async () => {
		if (!form.name.trim() || !form.categoryId) return
		try {
			await api.items.create({
				name: form.name.trim(),
				sku: form.sku.trim() || undefined,
				description: form.description.trim() || undefined,
				categoryId: +form.categoryId,
				workerId: form.workerId ? +form.workerId : null
			})
			setForm({ name: '', sku: '', description: '', categoryId: '', workerId: '' })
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

	const remove = async (item: Item) => {
		if (!confirm(`Удалить товар «${item.name}»?`)) return
		try {
			await api.items.remove(item.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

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
							{worker.lastName} {worker.firstName} ({worker.departmentName})
						</option>
					))}
				</select>
				<button onClick={add}>Добавить товар</button>
			</div>

			<table>
				<thead>
					<tr>
						<th>Товар</th>
						<th>Артикул</th>
						<th>Категория</th>
						<th>У кого</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{items.map(item => (
						<tr key={item.id}>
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
											{worker.lastName} {worker.firstName} ({worker.departmentName})
										</option>
									))}
								</select>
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
