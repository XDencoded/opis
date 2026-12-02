import { useCallback, useEffect, useState } from 'react'

import { api } from '../api'
import type { Category } from '../types'

export function CategoriesTab({ onError }: { onError: (message: string) => void }) {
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
			<div className="row">
				<input
					value={name}
					placeholder="Название категории"
					onChange={e => setName(e.target.value)}
					onKeyDown={e => e.key === 'Enter' && add()}
				/>
				<button onClick={add}>Добавить категорию</button>
			</div>

			<ul className="list">
				{categories.map(category => (
					<li key={category.id} className="row">
						<span>{category.name}</span>
						<span className="muted">товаров: {category._count?.Items ?? 0}</span>
						<button onClick={() => rename(category)}>Переименовать</button>
						<button className="danger" onClick={() => remove(category)}>
							Удалить
						</button>
					</li>
				))}
			</ul>
		</div>
	)
}
