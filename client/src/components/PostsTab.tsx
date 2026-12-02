import { useCallback, useEffect, useState } from 'react'

import { api } from '../api'
import type { Post } from '../types'

export function PostsTab({ onError }: { onError: (message: string) => void }) {
	const [posts, setPosts] = useState<Post[]>([])
	const [name, setName] = useState('')

	const load = useCallback(async () => {
		try {
			setPosts(await api.posts.list())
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
			await api.posts.create(name.trim())
			setName('')
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const rename = async (post: Post) => {
		const newName = prompt('Новое название должности', post.name)
		if (!newName || newName === post.name) return
		try {
			await api.posts.update(post.id, newName.trim())
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const remove = async (post: Post) => {
		if (!confirm(`Удалить должность «${post.name}»? У сотрудников она станет пустой.`)) return
		try {
			await api.posts.remove(post.id)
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
					placeholder="Название должности"
					onChange={e => setName(e.target.value)}
					onKeyDown={e => e.key === 'Enter' && add()}
				/>
				<button className="primary" onClick={add}>
					Добавить должность
				</button>
			</div>

			<ul className="list">
				{posts.map(post => (
					<li key={post.id} className="row">
						<span className="badge">{post.name}</span>
						<span className="muted">сотрудников: {post._count?.Workers ?? 0}</span>
						<button onClick={() => rename(post)}>Переименовать</button>
						<button className="danger" onClick={() => remove(post)}>
							Удалить
						</button>
					</li>
				))}
			</ul>
		</div>
	)
}
