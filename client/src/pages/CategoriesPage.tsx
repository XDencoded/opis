import { useCallback, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react'

import { api } from '../api'
import type { Category } from '../types'

interface Props {
	onError: (message: string) => void
}

export function CategoriesPage({ onError }: Props) {
	const [categories, setCategories] = useState<Category[]>([])
	const [name, setName] = useState('')

	const load = useCallback(async () => {
		try {
			setCategories(await api.categories.list())
		} catch (e) {
			onError((e as Error).message)
		}
	}, [onError])

	useEffect(() => {
		load()
	}, [load])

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
		if (!confirm(`Удалить категорию «${category.name}» и её товары?`)) return
		try {
			await api.categories.remove(category.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div>
			<header className="mb-6">
				<h1 className="text-2xl font-bold tracking-tight">Категории</h1>
				<p className="text-sm text-zinc-500 mt-0.5">
					Категории товаров.
				</p>
			</header>

			<div className="card p-4 mb-5 flex items-center gap-3">
				<input
					className="input flex-1"
					value={name}
					placeholder="Название категории"
					onChange={e => setName(e.target.value)}
					onKeyDown={e => e.key === 'Enter' && add()}
				/>
				<button className="btn btn-primary" onClick={add}>
					<Plus className="w-4 h-4" />
					Добавить категорию
				</button>
			</div>

			{categories.length === 0 ? (
				<div className="card p-10 text-center text-zinc-500">
					<Tags className="w-8 h-8 mx-auto mb-3 text-zinc-300" />
					Категорий пока нет
				</div>
			) : (
				<div className="card divide-y divide-zinc-100">
					{categories.map((category, i) => (
						<motion.div
							key={category.id}
							className="flex items-center gap-3 px-4 py-3"
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: i * 0.03, duration: 0.18 }}
						>
							<span className="badge">{category.name}</span>
							<span className="text-sm text-zinc-400">
								товаров: {category._count?.Items ?? 0}
							</span>
							<div className="ml-auto flex gap-1">
								<button className="btn-icon" title="Переименовать" onClick={() => rename(category)}>
									<Pencil className="w-4 h-4" />
								</button>
								<button className="btn-icon hover:!bg-red-50 hover:!text-red-600" title="Удалить" onClick={() => remove(category)}>
									<Trash2 className="w-4 h-4" />
								</button>
							</div>
						</motion.div>
					))}
				</div>
			)}
		</div>
	)
}
