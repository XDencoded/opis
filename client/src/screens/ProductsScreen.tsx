import { useCallback, useState } from 'react'
import { motion } from 'motion/react'
import { Package, Pencil, Plus, Trash2 } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Product } from '../types'
import { getDepartmentColor } from '../lib/colors'

interface Props {
	onError: (message: string) => void
}

export function ProductsScreen({ onError }: Props) {
	const fetcher = useCallback(async () => {
		const [products, categories] = await Promise.all([
			api.products.list(),
			api.categories.list()
		])
		return { products, categories }
	}, [])
	const { data, load } = useCollection(fetcher, onError)
	const [name, setName] = useState('')
	const [categoryId, setCategoryId] = useState('')
	const [quantity, setQuantity] = useState('1')

	const products = data?.products ?? []
	const categories = data?.categories ?? []
	const count = Math.max(1, Math.min(+quantity || 1, 500))

	const add = async () => {
		if (!name.trim() || !categoryId) return
		try {
			await api.products.create(name.trim(), +categoryId, count)
			setName('')
			setQuantity('1')
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const rename = async (product: Product) => {
		const newName = prompt('Новое название товара', product.name)
		if (!newName || newName === product.name) return
		try {
			await api.products.update(product.id, newName.trim(), product.categoryId)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const remove = async (product: Product) => {
		if (
			!confirm(
				`Удалить товар «${product.name}» и все его единицы (${product._count?.Items ?? 0} шт.)?`
			)
		)
			return
		try {
			await api.products.remove(product.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div>
			<PageHeader
				title="Товары"
				subtitle="Справочник товаров: название, категория и количество — единицы сразу появятся в «Учёте»."
			/>

			<div className="card p-4 mb-5 flex items-center gap-3 flex-wrap">
				<input
					className="input flex-1 min-w-48"
					value={name}
					placeholder="Название товара * (например, Моноблок)"
					onChange={e => setName(e.target.value)}
					onKeyDown={e => e.key === 'Enter' && add()}
				/>
				<select
					className="input min-w-44"
					value={categoryId}
					onChange={e => setCategoryId(e.target.value)}
				>
					<option value="">Категория *</option>
					{categories.map(category => (
						<option key={category.id} value={category.id}>
							{category.name}
						</option>
					))}
				</select>
				<input
					className="input min-w-24"
					type="number"
					min={1}
					max={500}
					value={quantity}
					placeholder="Кол-во"
					onChange={e => setQuantity(e.target.value)}
				/>
				<button
					className="btn btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={!name.trim() || !categoryId}
					onClick={add}
				>
					<Plus className="w-4 h-4" />
					{count > 1 ? `Добавить (${count} шт.)` : 'Добавить товар'}
				</button>
			</div>

			{products.length === 0 ? (
				<div className="card">
					<EmptyState icon={Package} text="Товаров пока нет" />
				</div>
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
					{products.map((product, i) => {
						const color = getDepartmentColor(product.categoryId)
						return (
							<motion.div
								key={product.id}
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
										<Package className="w-5 h-5" />
									</div>
									<div className="min-w-0">
										<div className="font-semibold leading-snug break-words">
											{product.name}
										</div>
										<div className="flex items-center gap-2 mt-1">
											<span className={`badge border ${color.badge}`}>
												{product.Category?.name ?? '—'}
											</span>
											<span className="text-sm text-zinc-400">
												{product._count?.Items ?? 0} ед.
											</span>
										</div>
									</div>
								</div>
								<div className="flex gap-2 mt-4">
									<button className="btn btn-ghost" onClick={() => rename(product)}>
										<Pencil className="w-3.5 h-3.5" />
										Переименовать
									</button>
									<button className="btn btn-danger" onClick={() => remove(product)}>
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
