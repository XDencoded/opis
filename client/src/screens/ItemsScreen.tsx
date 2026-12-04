import { useCallback, useState } from 'react'
import { motion } from 'motion/react'
import {
	Check,
	Hash,
	Layers,
	Pencil,
	Plus,
	Trash2,
	X
} from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Item } from '../types'
import { getDepartmentColor } from '../lib/colors'

interface Props {
	onError: (message: string) => void
}

const emptyEditForm = {
	name: '',
	description: '',
	categoryId: '',
	needsInventoryNumber: true,
	stockQuantity: '0'
}

export function ItemsScreen({ onError }: Props) {
	const fetcher = useCallback(async () => {
		const [items, categories] = await Promise.all([
			api.items.list(),
			api.categories.list()
		])
		return { items, categories }
	}, [])
	const { data, load } = useCollection(fetcher, onError)
	const [name, setName] = useState('')
	const [description, setDescription] = useState('')
	const [categoryId, setCategoryId] = useState('')
	const [stockQuantity, setStockQuantity] = useState('0')
	const [needsInventoryNumber, setNeedsInventoryNumber] = useState(true)
	const [editingId, setEditingId] = useState<number | null>(null)
	const [editForm, setEditForm] = useState(emptyEditForm)

	const items = data?.items ?? []
	const categories = data?.categories ?? []

	const add = async () => {
		if (!name.trim()) return
		try {
			await api.items.create({
				name: name.trim(),
				description: description.trim(),
				categoryId: categoryId ? +categoryId : null,
				needsInventoryNumber,
				stockQuantity: Math.max(0, +stockQuantity || 0)
			})
			setName('')
			setDescription('')
			setStockQuantity('0')
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const startEdit = (item: Item) => {
		setEditForm({
			name: item.name,
			description: item.description,
			categoryId: item.categoryId ? String(item.categoryId) : '',
			needsInventoryNumber: item.needsInventoryNumber,
			stockQuantity: String(item.stockQuantity)
		})
		setEditingId(item.id)
	}

	const saveEdit = async () => {
		if (editingId === null) return
		if (!editForm.name.trim()) {
			onError('Заполните название товара')
			return
		}
		try {
			await api.items.update(editingId, {
				name: editForm.name.trim(),
				description: editForm.description.trim(),
				categoryId: editForm.categoryId ? +editForm.categoryId : null,
				needsInventoryNumber: editForm.needsInventoryNumber,
				stockQuantity: Math.max(0, +editForm.stockQuantity || 0)
			})
			setEditingId(null)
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
			<PageHeader
				title="Товары"
				subtitle="Номенклатура. Для техники дороже 10К включите инвентарные номера — экземпляры заводятся на странице «Учёт». Для мелочи укажите количество на складе."
			/>

			<div className="card p-4 mb-5 flex items-end gap-3 flex-wrap">
				<label className="block flex-1 min-w-48">
					<span className="block text-xs font-medium text-zinc-500 mb-1">
						Название товара *
					</span>
					<input
						className="input"
						value={name}
						onChange={e => setName(e.target.value)}
						onKeyDown={e => e.key === 'Enter' && add()}
					/>
				</label>
				<label className="block flex-1 min-w-48">
					<span className="block text-xs font-medium text-zinc-500 mb-1">
						Описание товара
					</span>
					<input
						className="input"
						value={description}
						onChange={e => setDescription(e.target.value)}
						onKeyDown={e => e.key === 'Enter' && add()}
					/>
				</label>
				<label className="block min-w-44">
					<span className="block text-xs font-medium text-zinc-500 mb-1">Категория</span>
					<select
						className="input"
						value={categoryId}
						onChange={e => setCategoryId(e.target.value)}
					>
						<option value="">—</option>
						{categories.map(category => (
							<option key={category.id} value={category.id}>
								{category.name}
							</option>
						))}
					</select>
				</label>
				<label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm cursor-pointer">
					<input
						type="checkbox"
						className="accent-zinc-900"
						checked={needsInventoryNumber}
						onChange={e => setNeedsInventoryNumber(e.target.checked)}
					/>
					Инв. номера
				</label>
				<label className="block min-w-24">
					<span className="block text-xs font-medium text-zinc-500 mb-1">Кол-во</span>
					<input
						className="input"
						type="number"
						min={0}
						value={stockQuantity}
						onChange={e => setStockQuantity(e.target.value)}
					/>
				</label>
				<button
					className="btn btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={!name.trim()}
					onClick={add}
				>
					<Plus className="w-4 h-4" />
					Добавить товар
				</button>
			</div>

			{items.length === 0 ? (
				<div className="card">
					<EmptyState icon={Layers} text="Товаров пока нет" />
				</div>
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
					{items.map((item, i) => {
						const color = getDepartmentColor(item.categoryId ?? 0)
						const editing = editingId === item.id
						return (
							<motion.div
								key={item.id}
								className={`card p-5 relative overflow-hidden ${
									editing ? 'bg-blue-50/50 ring-2 ring-inset ring-blue-400' : ''
								}`}
								initial={{ opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: i * 0.04, duration: 0.2 }}
								whileHover={{ y: -3 }}
							>
								<div className={`absolute left-0 top-0 bottom-0 w-1 ${color.bar}`} />
								{editing ? (
									<div className="flex flex-col gap-3">
										<label className="block">
											<span className="block text-xs font-medium text-zinc-500 mb-1">
												Название *
											</span>
											<input
												className="input"
												value={editForm.name}
												onChange={e =>
													setEditForm({ ...editForm, name: e.target.value })
												}
											/>
										</label>
										<label className="block">
											<span className="block text-xs font-medium text-zinc-500 mb-1">
												Категория
											</span>
											<select
												className="input"
												value={editForm.categoryId}
												onChange={e =>
													setEditForm({ ...editForm, categoryId: e.target.value })
												}
											>
												<option value="">—</option>
												{categories.map(category => (
													<option key={category.id} value={category.id}>
														{category.name}
													</option>
												))}
											</select>
										</label>
										<label className="block">
											<span className="block text-xs font-medium text-zinc-500 mb-1">
												Описание
											</span>
											<textarea
												className="input min-h-16"
												value={editForm.description}
												onChange={e =>
													setEditForm({ ...editForm, description: e.target.value })
												}
											/>
										</label>
										<label className="flex items-center gap-2 text-sm cursor-pointer">
											<input
												type="checkbox"
												className="accent-zinc-900"
												checked={editForm.needsInventoryNumber}
												onChange={e =>
													setEditForm({
														...editForm,
														needsInventoryNumber: e.target.checked
													})
												}
											/>
											Инвентарные номера
										</label>
										{!editForm.needsInventoryNumber && (
											<label className="block">
												<span className="block text-xs font-medium text-zinc-500 mb-1">
													Кол-во на складе
												</span>
												<input
													className="input"
													type="number"
													min={0}
													value={editForm.stockQuantity}
													onChange={e =>
														setEditForm({
															...editForm,
															stockQuantity: e.target.value
														})
													}
												/>
											</label>
										)}
										<div className="flex gap-2">
											<button className="btn btn-primary" onClick={saveEdit}>
												<Check className="w-3.5 h-3.5" />
												Сохранить
											</button>
											<button
												className="btn btn-ghost"
												onClick={() => setEditingId(null)}
											>
												<X className="w-3.5 h-3.5" />
												Отмена
											</button>
										</div>
									</div>
								) : (
									<>
										<div className="flex items-start gap-3">
											<div
												className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${color.tile}`}
											>
												<Layers className="w-5 h-5" />
											</div>
											<div className="min-w-0">
												<div className="font-semibold leading-snug break-words">
													{item.name}
												</div>
												<div className="flex items-center gap-2 mt-1 flex-wrap">
													{item.Category?.name && (
														<span className={`badge border ${color.badge}`}>
															{item.Category.name}
														</span>
													)}
													{item.needsInventoryNumber && (
														<span className="badge border bg-zinc-100 text-zinc-600">
															<Hash className="w-3 h-3" />
															инв. №
														</span>
													)}
													{!item.needsInventoryNumber && (
														<span className="text-sm text-zinc-400">
															на складе: {item.stockQuantity}
														</span>
													)}
													<span className="text-sm text-zinc-400">
														{item._count?.Units ?? 0} ед.
													</span>
												</div>
											</div>
										</div>
										{item.description && (
											<p className="text-sm text-zinc-500 mt-3 whitespace-pre-line break-words">
												{item.description}
											</p>
										)}
										<div className="flex gap-2 mt-4">
											<button className="btn btn-ghost" onClick={() => startEdit(item)}>
												<Pencil className="w-3.5 h-3.5" />
												Изменить
											</button>
											<button className="btn btn-danger" onClick={() => remove(item)}>
												<Trash2 className="w-3.5 h-3.5" />
												Удалить
											</button>
										</div>
									</>
								)}
							</motion.div>
						)
					})}
				</div>
			)}
		</div>
	)
}
