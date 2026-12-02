import { useCallback, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Briefcase, Pencil, Plus, Trash2 } from 'lucide-react'

import { api } from '../api'
import type { Post } from '../types'

interface Props {
	onError: (message: string) => void
}

export function PostsPage({ onError }: Props) {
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
			<header className="mb-6">
				<h1 className="text-2xl font-bold tracking-tight">Должности</h1>
				<p className="text-sm text-zinc-500 mt-0.5">
					Справочник должностей для сотрудников.
				</p>
			</header>

			<div className="card p-4 mb-5 flex items-center gap-3">
				<input
					className="input flex-1"
					value={name}
					placeholder="Название должности"
					onChange={e => setName(e.target.value)}
					onKeyDown={e => e.key === 'Enter' && add()}
				/>
				<button className="btn btn-primary" onClick={add}>
					<Plus className="w-4 h-4" />
					Добавить должность
				</button>
			</div>

			{posts.length === 0 ? (
				<div className="card p-10 text-center text-zinc-500">
					<Briefcase className="w-8 h-8 mx-auto mb-3 text-zinc-300" />
					Должностей пока нет
				</div>
			) : (
				<div className="card divide-y divide-zinc-100">
					{posts.map((post, i) => (
						<motion.div
							key={post.id}
							className="flex items-center gap-3 px-4 py-3"
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: i * 0.03, duration: 0.18 }}
						>
							<span className="badge">{post.name}</span>
							<span className="text-sm text-zinc-400">
								сотрудников: {post._count?.Workers ?? 0}
							</span>
							<div className="ml-auto flex gap-1">
								<button className="btn-icon" title="Переименовать" onClick={() => rename(post)}>
									<Pencil className="w-4 h-4" />
								</button>
								<button className="btn-icon hover:!bg-red-50 hover:!text-red-600" title="Удалить" onClick={() => remove(post)}>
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
