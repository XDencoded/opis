import { useCallback, useState } from 'react'
import { motion } from 'motion/react'
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Category } from '../types'
import { getDepartmentColor } from '../lib/colors'

interface Props {
	onError: (message: string) => void
}

export function CategoriesScreen({ onError }: Props) {
	const fetcher = useCallback(() => api.categories.list(), [])
	const { data: categories, load } = useCollection(fetcher, onError)
	const [name, setName] = useState('')

	const add = async () => {
		if (!name.trim()) return
		try {
			await api.categories.create(name.trim())
			setName('')
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const rename = async (category: Category) => {
		const newName = prompt('Новое название категории', category.name)
		if (!newName || newName === category.name) return
		try {
			await api.categories.update(category.id, newName.trim())
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const remove = async (category: Category) => {
		if (!confirm(`Удалить категорию «${category.name}» вместе с её товарами?`)) return
		try {
			await api.categories.remove(category.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div>
			<PageHeader title="Категории" subtitle="Категории, к которым относятся товары." />

			<div className="card p-4 mb-5 flex items-end gap-3">
				<label className="block flex-1">
					<span className="block text-xs font-medium text-zinc-500 mb-1">
						Название новой категории
					</span>
					<input
						className="input"
						value={name}
						onChange={e => setName(e.target.value)}
						onKeyDown={e => e.key === 'Enter' && add()}
					/>
				</label>
				<button className="btn btn-primary" onClick={add}>
					<Plus className="w-4 h-4" />
					Добавить категорию
				</button>
			</div>

			{!categories || categories.length === 0 ? (
				<div className="card">
					<EmptyState icon={Tags} text="Категорий пока нет" />
				</div>
			) : (
				<div className="card p-3 flex flex-col gap-1">
					{categories.map((category, i) => {
						const color = getDepartmentColor(category.id)
						return (
							<motion.div
								key={category.id}
								className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-zinc-50"
								initial={{ opacity: 0, y: 6 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: i * 0.03, duration: 0.18 }}
							>
								<span className={`w-2.5 h-2.5 rounded-full ${color.dot}`} />
								<span className="font-medium">{category.name}</span>
								<span className="text-sm text-zinc-400">
									{category._count?.Items ?? 0} товаров
								</span>
								<div className="ml-auto flex gap-1">
									<button
										className="btn-icon !p-1.5"
										title="Переименовать"
										onClick={() => rename(category)}
									>
										<Pencil className="w-4 h-4" />
									</button>
									<button
										className="btn-icon !p-1.5 hover:!bg-red-50 hover:!text-red-600"
										title="Удалить"
										onClick={() => remove(category)}
									>
										<Trash2 className="w-4 h-4" />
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
