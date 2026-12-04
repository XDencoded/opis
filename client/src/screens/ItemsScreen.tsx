import { useCallback, useState } from 'react'
import { motion } from 'motion/react'
import { Hash, Layers, Pencil, Plus, Trash2 } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Item } from '../types'
import { getDepartmentColor } from '../lib/colors'

interface Props {
	onError: (message: string) => void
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

	const edit = async (item: Item) => {
		const newName = prompt('Новое название товара', item.name)
		if (!newName) return
		const newDescription = prompt('Описание товара', item.description)
		if (newDescription === null) return
		if (newName === item.name && newDescription.trim() === item.description) return
		try {
			await api.items.update(item.id, {
				name: newName.trim(),
				description: newDescription.trim()
			})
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
						return (
							<motion.div
								key={item.id}
								className="card p-5 relative overflow-hidden"
								initial={{ opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: i * 0.04, duration: 0.2 }}
								whileHover={{ y: -3 }}
							>
								<div className={`absolute left-0 top-0 bottom-0 w-1 ${color.bar}`} />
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
								<div className="flex gap-2 mt-4">
									<button className="btn btn-ghost" onClick={() => edit(item)}>
										<Pencil className="w-3.5 h-3.5" />
										Переименовать
									</button>
									<button className="btn btn-danger" onClick={() => remove(item)}>
										<Trash2 className="w-3.5 h-3.5" />
										Удалить
									</button>
								</div>
							</motion.div>
						)
					})}
				</div>
			)}
		</div>
	)
}
