import { useCallback, useState } from 'react'
import { motion } from 'motion/react'
import { Building2, Check, Pencil, Plus, Trash2, Users, X } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Department } from '../types'
import { getDepartmentColor } from '../lib/colors'

interface Props {
	onError: (message: string) => void
}

export function DepartmentsScreen({ onError }: Props) {
	const fetcher = useCallback(() => api.departments.list(), [])
	const { data: departments, load } = useCollection(fetcher, onError)
	const [name, setName] = useState('')
	const [editingId, setEditingId] = useState<number | null>(null)
	const [editName, setEditName] = useState('')

	const add = async () => {
		if (!name.trim()) return
		try {
			await api.departments.create(name.trim())
			setName('')
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const startEdit = (department: Department) => {
		setEditingId(department.id)
		setEditName(department.name)
	}

	const saveEdit = async () => {
		if (editingId === null || !editName.trim()) return
		try {
			await api.departments.update(editingId, editName.trim())
			setEditingId(null)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const remove = async (department: Department) => {
		if (!confirm(`Удалить отдел «${department.name}» вместе с сотрудниками?`)) return
		try {
			await api.departments.remove(department.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div>
			<PageHeader
				title="Отделы"
				subtitle="Создавайте отделы. Сотрудники заполняются на отдельной странице."
			/>

			<div className="card p-4 mb-5 flex items-end gap-3">
				<label className="block flex-1">
					<span className="block text-xs font-medium text-zinc-500 mb-1">
						Название нового отдела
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
					Добавить отдел
				</button>
			</div>

			{!departments || departments.length === 0 ? (
				<div className="card">
					<EmptyState icon={Building2} text="Отделов пока нет — создайте первый" />
				</div>
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
					{departments.map((department, i) => {
						const color = getDepartmentColor(department.id)
						const editing = editingId === department.id
						return (
							<motion.div
								key={department.id}
								className={`card p-5 flex flex-col gap-3 relative overflow-hidden ${
									editing ? 'bg-blue-50/50 ring-2 ring-inset ring-blue-400' : ''
								}`}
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
										<Building2 className="w-5 h-5" />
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
												{department.name}
											</div>
										)}
										<div className="flex items-center gap-1.5 text-sm text-zinc-500 mt-0.5">
											<Users className="w-3.5 h-3.5" />
											{department._count?.Employees ?? 0} чел.
											<span
												className={`ml-1 w-2 h-2 rounded-full ${color.dot}`}
												title={`Цвет отдела: ${color.key}`}
											/>
										</div>
									</div>
								</div>
								<div className="flex gap-2 mt-auto pt-2">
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
												onClick={() => startEdit(department)}
											>
												<Pencil className="w-3.5 h-3.5" />
												Изменить
											</button>
											<button
												className="btn btn-danger"
												onClick={() => remove(department)}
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
