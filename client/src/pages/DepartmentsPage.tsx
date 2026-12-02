import { useCallback, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Building2, Pencil, Plus, Trash2, Users } from 'lucide-react'

import { api } from '../api'
import type { Department } from '../types'
import { getDepartmentColor } from '../utils/colors'

interface Props {
	onError: (message: string) => void
}

export function DepartmentsPage({ onError }: Props) {
	const [departments, setDepartments] = useState<Department[]>([])
	const [name, setName] = useState('')

	const load = useCallback(async () => {
		try {
			setDepartments(await api.departments.list())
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
			await api.departments.create(name.trim())
			setName('')
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const rename = async (department: Department) => {
		const newName = prompt('Новое название отдела', department.name)
		if (!newName || newName === department.name) return
		try {
			await api.departments.update(department.id, newName.trim())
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
			<header className="mb-6">
				<h1 className="text-2xl font-bold tracking-tight">Отделы</h1>
				<p className="text-sm text-zinc-500 mt-0.5">
					Создавайте отделы. Сотрудники заполняются на отдельной странице.
				</p>
			</header>

			<div className="card p-4 mb-5 flex items-center gap-3">
				<input
					className="input flex-1"
					value={name}
					placeholder="Название нового отдела"
					onChange={e => setName(e.target.value)}
					onKeyDown={e => e.key === 'Enter' && add()}
				/>
				<button className="btn btn-primary" onClick={add}>
					<Plus className="w-4 h-4" />
					Добавить отдел
				</button>
			</div>

			{departments.length === 0 ? (
				<div className="card p-10 text-center text-zinc-500">
					<Building2 className="w-8 h-8 mx-auto mb-3 text-zinc-300" />
					Отделов пока нет — создайте первый
				</div>
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
					{departments.map((department, i) => {
						const color = getDepartmentColor(department.id)
						return (
							<motion.div
								key={department.id}
								className="card p-5 flex flex-col gap-3 relative overflow-hidden"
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
									<div className="min-w-0">
										<div className="font-semibold leading-snug break-words">
											{department.name}
										</div>
										<div className="flex items-center gap-1.5 text-sm text-zinc-500 mt-0.5">
											<Users className="w-3.5 h-3.5" />
											{department._count?.Workers ?? 0} чел.
											<span
												className={`ml-1 w-2 h-2 rounded-full ${color.dot}`}
												title={`Цвет отдела: ${color.key}`}
											/>
										</div>
									</div>
								</div>
								<div className="flex gap-2 mt-auto pt-2">
									<button className="btn btn-ghost" onClick={() => rename(department)}>
										<Pencil className="w-3.5 h-3.5" />
										Переименовать
									</button>
									<button className="btn btn-danger" onClick={() => remove(department)}>
										<Trash2 className="w-3.5 h-3.5" />
										Удалить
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
