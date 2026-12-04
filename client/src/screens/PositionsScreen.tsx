import { useCallback, useState } from 'react'
import { motion } from 'motion/react'
import { Briefcase, Check, Pencil, Plus, Trash2, X } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Position } from '../types'

interface Props {
	onError: (message: string) => void
}

export function PositionsScreen({ onError }: Props) {
	const fetcher = useCallback(async () => {
		return { positions: await api.positions.list() }
	}, [])
	const { data, load } = useCollection(fetcher, onError)
	const [name, setName] = useState('')
	const [editingId, setEditingId] = useState<number | null>(null)
	const [editName, setEditName] = useState('')

	const positions = data?.positions ?? []

	const add = async () => {
		if (!name.trim()) return
		try {
			await api.positions.create(name.trim())
			setName('')
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const startEdit = (position: Position) => {
		setEditingId(position.id)
		setEditName(position.name)
	}

	const saveEdit = async () => {
		if (editingId === null || !editName.trim()) return
		try {
			await api.positions.update(editingId, editName.trim())
			setEditingId(null)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const remove = async (position: Position) => {
		if (!confirm(`Удалить должность «${position.name}»?`)) return
		try {
			await api.positions.remove(position.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div>
			<PageHeader
				title="Должности"
				subtitle="Справочник должностей. Должность обязательна для сотрудника."
			/>

			<div className="card p-4 mb-5 flex items-end gap-3 flex-wrap">
				<label className="block flex-1 min-w-48">
					<span className="block text-xs font-medium text-zinc-500 mb-1">
						Название должности *
					</span>
					<input
						className="input"
						value={name}
						onChange={e => setName(e.target.value)}
						onKeyDown={e => e.key === 'Enter' && add()}
					/>
				</label>
				<button
					className="btn btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={!name.trim()}
					onClick={add}
				>
					<Plus className="w-4 h-4" />
					Добавить должность
				</button>
			</div>

			{positions.length === 0 ? (
				<div className="card">
					<EmptyState icon={Briefcase} text="Должностей пока нет" />
				</div>
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
					{positions.map((position, i) => {
						const editing = editingId === position.id
						return (
							<motion.div
								key={position.id}
								className={`card p-5 relative overflow-hidden ${
									editing ? 'bg-blue-50/50 ring-2 ring-inset ring-blue-400' : ''
								}`}
								initial={{ opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: i * 0.04, duration: 0.2 }}
								whileHover={{ y: -3 }}
							>
								<div className="absolute left-0 top-0 bottom-0 w-1 bg-violet-400" />
								<div className="flex items-start gap-3">
									<div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-violet-50 text-violet-600">
										<Briefcase className="w-5 h-5" />
									</div>
									<div className="min-w-0 flex-1">
										{editing ? (
											<input
												className="input"
												value={editName}
												onChange={e => setEditName(e.target.value)}
												onKeyDown={e => e.key === 'Enter' && saveEdit()}
												autoFocus
											/>
										) : (
											<div className="font-semibold leading-snug break-words">
												{position.name}
											</div>
										)}
										<div className="text-sm text-zinc-400 mt-1">
											{position._count?.Employees ?? 0} сотр.
										</div>
									</div>
								</div>
								<div className="flex gap-2 mt-4">
									{editing ? (
										<>
											<button className="btn btn-primary" onClick={saveEdit}>
												<Check className="w-3.5 h-3.5" />
												Сохранить
											</button>
											<button
												className="btn btn-ghost"
												onClick={() => setEditingId(null)}
											>
												<X className="w-3.5 h-3.5" />
												Отмена
											</button>
										</>
									) : (
										<>
											<button
												className="btn btn-ghost"
												onClick={() => startEdit(position)}
											>
												<Pencil className="w-3.5 h-3.5" />
												Изменить
											</button>
											<button
												className="btn btn-danger"
												onClick={() => remove(position)}
											>
												<Trash2 className="w-3.5 h-3.5" />
												Удалить
											</button>
										</>
									)}
								</div>
							</motion.div>
						)
					})}
				</div>
			)}
		</div>
	)
}
