import { useState } from 'react'
import { Plus } from 'lucide-react'

import { api } from '../../lib/api'
import type { Post } from '../../types'

interface WorkerFormProps {
	departmentId: number
	posts: Post[]
	onCreated: () => void
	onError: (message: string) => void
}

const emptyForm = { lastName: '', firstName: '', patronymic: '', postId: '' }

export function WorkerForm({ departmentId, posts, onCreated, onError }: WorkerFormProps) {
	const [form, setForm] = useState(emptyForm)

	const add = async () => {
		if (!form.firstName.trim() || !form.lastName.trim()) return
		try {
			await api.departments.workers.create(departmentId, {
				firstName: form.firstName.trim(),
				lastName: form.lastName.trim(),
				patronymic: form.patronymic.trim() || undefined,
				postId: form.postId ? +form.postId : null
			})
			setForm(emptyForm)
			onCreated()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div className="border-t border-zinc-100 pt-4">
			<div className="text-sm font-medium text-zinc-600 mb-2">Новый сотрудник</div>
			<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2">
				<input
					className="input"
					value={form.lastName}
					placeholder="Фамилия *"
					onChange={e => setForm({ ...form, lastName: e.target.value })}
				/>
				<input
					className="input"
					value={form.firstName}
					placeholder="Имя *"
					onChange={e => setForm({ ...form, firstName: e.target.value })}
				/>
				<input
					className="input"
					value={form.patronymic}
					placeholder="Отчество"
					onChange={e => setForm({ ...form, patronymic: e.target.value })}
				/>
				<select
					className="input"
					value={form.postId}
					onChange={e => setForm({ ...form, postId: e.target.value })}
				>
					<option value="">Без должности</option>
					{posts.map(post => (
						<option key={post.id} value={post.id}>
							{post.name}
						</option>
					))}
				</select>
				<button
					className="btn btn-primary justify-center"
					disabled={!form.firstName.trim() || !form.lastName.trim()}
					onClick={add}
				>
					<Plus className="w-4 h-4" />
					Добавить
				</button>
			</div>
		</div>
	)
}
