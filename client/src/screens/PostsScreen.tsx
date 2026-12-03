import { useCallback, useState } from 'react'
import { motion } from 'motion/react'
import { Briefcase, Pencil, Plus, Trash2 } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Post } from '../types'

interface Props {
	onError: (message: string) => void
}

export function PostsScreen({ onError }: Props) {
	const fetcher = useCallback(() => api.posts.list(), [])
	const { data: posts, load } = useCollection(fetcher, onError)
	const [name, setName] = useState('')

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
		if (!confirm(`Удалить должность «${post.name}»?`)) return
		try {
			await api.posts.remove(post.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div>
			<PageHeader title="Должности" subtitle="Справочник должностей сотрудников." />

			<div className="card p-4 mb-5 flex items-center gap-3">
				<input
					className="input flex-1"
					value={name}
					placeholder="Название новой должности"
					onChange={e => setName(e.target.value)}
					onKeyDown={e => e.key === 'Enter' && add()}
				/>
				<button className="btn btn-primary" onClick={add}>
					<Plus className="w-4 h-4" />
					Добавить должность
				</button>
			</div>

			{!posts || posts.length === 0 ? (
				<div className="card">
					<EmptyState icon={Briefcase} text="Должностей пока нет" />
				</div>
			) : (
				<div className="card p-3 flex flex-col gap-1">
					{posts.map((post, i) => (
						<motion.div
							key={post.id}
							className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-zinc-50"
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: i * 0.03, duration: 0.18 }}
						>
							<span className="badge">Должность</span>
							<span className="font-medium">{post.name}</span>
							<span className="text-sm text-zinc-400">{post._count?.Workers ?? 0} чел.</span>
							<div className="ml-auto flex gap-1">
								<button
									className="btn-icon !p-1.5"
									title="Переименовать"
									onClick={() => rename(post)}
								>
									<Pencil className="w-4 h-4" />
								</button>
								<button
									className="btn-icon !p-1.5 hover:!bg-red-50 hover:!text-red-600"
									title="Удалить"
									onClick={() => remove(post)}
								>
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
