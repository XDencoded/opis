import { useCallback, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Building2, Package, Pencil, Plus, Trash2, Users } from 'lucide-react'

import { api } from '../api'
import type { Department } from '../types'

interface Props {
	onError: (message: string) => void
}

export function DepartmentsPage({ onError }: Props) {
	const [departments, setDepartments] = useState<Department[]>([])
	const [workerCount, setWorkerCount] = useState(0)
	const [itemCount, setItemCount] = useState(0)
	const [name, setName] = useState('')

	const load = useCallback(async () => {
		try {
			const [departmentsData, itemsData] = await Promise.all([
				api.departments.list(),
				api.items.list()
			])
			setDepartments(departmentsData)
			setItemCount(itemsData.length)
			setWorkerCount(
				departmentsData.reduce((sum, d) => sum + (d._count?.Workers ?? 0), 0)
			)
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

	const stats = [
		{ label: 'Отделов', value: departments.length, icon: Building2 },
		{ label: 'Сотрудников', value: workerCount, icon: Users },
		{ label: 'Товаров', value: itemCount, icon: Package }
	]

	return (
		<div>
			<header className="mb-6">
				<h1 className="text-2xl font-bold tracking-tight">Отделы</h1>
				<p className="text-sm text-zinc-500 mt-0.5">
					Создавайте отделы. Сотрудники заполняются на отдельной странице.
				</p>
			</header>

			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
				{stats.map(({ label, value, icon: Icon }) => (
					<div key={label} className="card p-5 flex items-center gap-4">
						<div className="w-11 h-11 rounded-lg bg-zinc-900 flex items-center justify-center">
							<Icon className="w-5 h-5 text-white" />
						</div>
						<div>
							<div className="text-2xl font-bold leading-tight">{value}</div>
							<div className="text-sm text-zinc-500">{label}</div>
						</div>
					</div>
				))}
			</div>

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
					{departments.map((department, i) => (
						<motion.div
							key={department.id}
							className="card p-5 flex flex-col gap-3"
							initial={{ opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: i * 0.04, duration: 0.2 }}
						>
							<div className="flex items-start gap-3">
								<div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
									<Building2 className="w-5 h-5 text-blue-600" />
								</div>
								<div className="min-w-0">
									<div className="font-semibold leading-snug break-words">
										{department.name}
									</div>
									<div className="text-sm text-zinc-500 mt-0.5">
										Сотрудников: {department._count?.Workers ?? 0}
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
					))}
				</div>
			)}
		</div>
	)
}
