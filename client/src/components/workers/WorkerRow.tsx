import { motion } from 'motion/react'
import { Crown, Trash2 } from 'lucide-react'

import { api } from '../../lib/api'
import type { Post, WorkerOption } from '../../types'
import { cn } from '../../lib/cn'
import { getDepartmentColor } from '../../lib/colors'
import { Avatar } from '../ui/Avatar'

interface WorkerRowProps {
	worker: WorkerOption
	posts: Post[]
	index: number
	onChanged: (worker: WorkerOption) => void
	onRemoved: (worker: WorkerOption) => void
	onError: (message: string) => void
}

export function WorkerRow({ worker, posts, index, onChanged, onRemoved, onError }: WorkerRowProps) {
	const chief = worker.isChief

	const changePost = async (postId: string) => {
		try {
			const updated = await api.departments.workers.update(
				worker.departmentId,
				worker.id,
				{ postId: postId ? +postId : null }
			)
			onChanged({ ...worker, ...updated, departmentName: worker.departmentName })
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const toggleChief = async () => {
		try {
			const updated = await api.departments.workers.update(
				worker.departmentId,
				worker.id,
				{ isChief: !worker.isChief }
			)
			onChanged({ ...worker, ...updated, departmentName: worker.departmentName })
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const remove = async () => {
		if (!confirm(`Удалить сотрудника ${worker.lastName} ${worker.firstName}?`)) return
		try {
			await api.departments.workers.remove(worker.departmentId, worker.id)
			onRemoved(worker)
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<motion.li
			className={cn(
				'flex items-center gap-3 flex-wrap p-3 rounded-lg border bg-zinc-50/60',
				chief
					? 'border-amber-300 bg-amber-50/40 shadow-[inset_3px_0_0_0_#fbbf24]'
					: 'border-zinc-100'
			)}
			initial={{ opacity: 0, y: 6 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: index * 0.03, duration: 0.18 }}
		>
			<Avatar
				text={`${worker.lastName[0]}${worker.firstName[0]}`}
				className={getDepartmentColor(worker.departmentId).avatar}
				chief={chief}
				title={chief ? worker.Post?.name ?? 'Руководитель' : undefined}
			/>
			<div className="min-w-0">
				<span className={cn('font-medium block min-w-52', chief && 'text-amber-900')}>
					{worker.lastName} {worker.firstName} {worker.patronymic}
				</span>
				{chief && (
					<span className="text-xs text-amber-600 font-medium">
						{worker.Post?.name ?? 'Руководитель'}
					</span>
				)}
			</div>
			<div className="ml-auto flex items-center gap-2">
				<button
					className={cn(
						'btn-icon !p-1.5 rounded-lg',
						chief
							? 'text-amber-500 !bg-amber-50'
							: 'hover:!bg-amber-50 hover:!text-amber-500'
					)}
					title={chief ? 'Снять метку руководителя' : 'Сделать руководителем'}
					onClick={toggleChief}
				>
					<Crown className="w-4 h-4" />
				</button>
				<select
					className="input"
					value={worker.postId ?? ''}
					onChange={e => changePost(e.target.value)}
				>
					<option value="">Без должности</option>
					{posts.map(post => (
						<option key={post.id} value={post.id}>
							{post.name}
						</option>
					))}
				</select>
				<button
					className="btn-icon !p-1.5 rounded-lg hover:!bg-red-50 hover:!text-red-600"
					title="Удалить"
					onClick={remove}
				>
					<Trash2 className="w-4 h-4" />
				</button>
			</div>
		</motion.li>
	)
}
