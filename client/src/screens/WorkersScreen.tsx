import { useCallback, useEffect, useState } from 'react'
import { UserRound, Users } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { WorkerForm } from '../components/workers/WorkerForm'
import { WorkerRow } from '../components/workers/WorkerRow'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Department, Post, WorkerOption } from '../types'
import { cn } from '../lib/cn'
import { getDepartmentColor } from '../lib/colors'

interface Props {
	onError: (message: string) => void
}

export function WorkersScreen({ onError }: Props) {
	const [departments, setDepartments] = useState<Department[]>([])
	const [posts, setPosts] = useState<Post[]>([])
	const [selected, setSelected] = useState<number | null>(null)
	const [workers, setWorkers] = useState<WorkerOption[]>([])

	const fetcher = useCallback(async () => {
		const [departmentsData, postsData] = await Promise.all([
			api.departments.list(),
			api.posts.list()
		])
		return { departments: departmentsData, posts: postsData }
	}, [])

	const { data } = useCollection(fetcher, onError)

	useEffect(() => {
		if (data) {
			setDepartments(data.departments)
			setPosts(data.posts)
		}
	}, [data])

	const refreshCounts = useCallback(async () => {
		setDepartments(await api.departments.list())
	}, [])

	const openDepartment = useCallback(
		async (departmentId: number) => {
			setSelected(departmentId)
			try {
				const list = await api.departments.workers.list(departmentId)
				const departmentName =
					departments.find(d => d.id === departmentId)?.name ?? ''
				setWorkers(
					list.map(worker => ({
						...worker,
						departmentId,
						departmentName
					}))
				)
			} catch (e) {
				onError((e as Error).message)
			}
		},
		[departments, onError]
	)

	const onChanged = (updated: WorkerOption) => {
		setWorkers(workers.map(w => (w.id === updated.id ? updated : w)))
	}

	const onRemoved = (worker: WorkerOption) => {
		setWorkers(workers.filter(w => w.id !== worker.id))
		refreshCounts().catch(() => undefined)
	}

	const selectedDepartment = departments.find(d => d.id === selected)
	const selectedColor = selectedDepartment
		? getDepartmentColor(selectedDepartment.id)
		: null

	return (
		<div>
			<PageHeader
				title="Сотрудники"
				subtitle="Выберите отдел слева и заполните его сотрудников. Корона — метка руководителя."
			/>

			<div className="grid grid-cols-1 lg:grid-cols-[300px,1fr] gap-5 items-start">
				<div className="card p-3">
					<div className="px-2 py-1.5 text-xs font-semibold text-zinc-400 uppercase tracking-wide">
						Отделы
					</div>
					<div className="flex flex-col gap-1">
						{departments.map(department => {
							const color = getDepartmentColor(department.id)
							return (
								<button
									key={department.id}
									className={cn(
										'flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors text-left cursor-pointer',
										selected === department.id
											? 'bg-zinc-900 text-white'
											: 'text-zinc-700 hover:bg-zinc-100'
									)}
									onClick={() => openDepartment(department.id)}
								>
									<span className="flex items-center gap-2 min-w-0">
										<span
											className={cn(
												'w-2.5 h-2.5 rounded-full shrink-0',
												selected === department.id ? color.bar : color.dot
											)}
										/>
										<span className="truncate">{department.name}</span>
									</span>
									<span
										className={cn(
											'text-xs px-2 py-0.5 rounded-full shrink-0',
											selected === department.id
												? 'bg-white/15 text-white'
												: 'bg-zinc-100 text-zinc-500'
										)}
									>
										{department._count?.Workers ?? 0}
									</span>
								</button>
							)
						})}
						{departments.length === 0 && (
							<p className="px-3 py-2 text-sm text-zinc-400">
								Сначала создайте отдел на странице «Отделы»
							</p>
						)}
					</div>
				</div>

				<div>
					{selectedDepartment && selectedColor ? (
						<div className="card p-5">
							<div className="flex items-center gap-2 mb-4">
								<span className={`w-3 h-3 rounded-full ${selectedColor.dot}`} />
								<h2 className="font-semibold">{selectedDepartment.name}</h2>
								<span className="text-sm text-zinc-400">· {workers.length} чел.</span>
							</div>

							{workers.length === 0 ? (
								<div className="text-center text-zinc-500 py-8">
									<UserRound className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
									В этом отделе пока нет сотрудников
								</div>
							) : (
								<ul className="flex flex-col gap-2 mb-5">
									{workers.map((worker, i) => (
										<WorkerRow
											key={worker.id}
											worker={worker}
											posts={posts}
											index={i}
											onChanged={onChanged}
											onRemoved={onRemoved}
											onError={onError}
										/>
									))}
								</ul>
							)}

							<WorkerForm
								departmentId={selectedDepartment.id}
								posts={posts}
								onCreated={() => {
									openDepartment(selectedDepartment.id).then(refreshCounts)
								}}
								onError={onError}
							/>
						</div>
					) : (
						<div className="card p-10 text-center text-zinc-500">
							<Users className="w-8 h-8 mx-auto mb-3 text-zinc-300" />
							Выберите отдел слева
						</div>
					)}
				</div>
			</div>
		</div>
	)
}
