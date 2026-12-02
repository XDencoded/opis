import { useCallback, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Crown, Plus, Trash2, UserRound, Users } from 'lucide-react'

import { api } from '../api'
import type { Department, Post, Worker } from '../types'
import { cn } from '../utils/cn'
import { getDepartmentColor, isChief } from '../utils/colors'

interface Props {
	onError: (message: string) => void
}

export function WorkersPage({ onError }: Props) {
	const [departments, setDepartments] = useState<Department[]>([])
	const [posts, setPosts] = useState<Post[]>([])
	const [selected, setSelected] = useState<number | null>(null)
	const [workers, setWorkers] = useState<Worker[]>([])
	const [form, setForm] = useState({
		lastName: '',
		firstName: '',
		patronymic: '',
		postId: ''
	})

	const load = useCallback(async () => {
		try {
			const [departmentsData, postsData] = await Promise.all([
				api.departments.list(),
				api.posts.list()
			])
			setDepartments(departmentsData)
			setPosts(postsData)
			return departmentsData
		} catch (e) {
			onError((e as Error).message)
			return []
		}
	}, [onError])

	const openDepartment = useCallback(
		async (departmentId: number) => {
			setSelected(departmentId)
			try {
				setWorkers(await api.departments.workers.list(departmentId))
			} catch (e) {
				onError((e as Error).message)
			}
		},
		[onError]
	)

	useEffect(() => {
		load().then(departmentsData => {
			if (departmentsData.length > 0) openDepartment(departmentsData[0].id)
		})
	}, [load, openDepartment])

	const addWorker = async () => {
		if (selected === null || !form.firstName.trim() || !form.lastName.trim()) return
		try {
			await api.departments.workers.create(selected, {
				firstName: form.firstName.trim(),
				lastName: form.lastName.trim(),
				patronymic: form.patronymic.trim() || undefined,
				postId: form.postId ? +form.postId : null
			})
			setForm({ lastName: '', firstName: '', patronymic: '', postId: '' })
			await openDepartment(selected)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const changePost = async (worker: Worker, postId: string) => {
		if (selected === null) return
		try {
			await api.departments.workers.update(worker.departmentId, worker.id, {
				postId: postId ? +postId : null
			})
			setWorkers(
				workers.map(w =>
					w.id === worker.id
						? { ...w, postId: postId ? +postId : null, Post: posts.find(p => p.id === +postId) ?? null }
						: w
				)
			)
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const removeWorker = async (worker: Worker) => {
		if (!confirm(`Удалить сотрудника ${worker.lastName} ${worker.firstName}?`)) return
		try {
			await api.departments.workers.remove(worker.departmentId, worker.id)
			setWorkers(workers.filter(w => w.id !== worker.id))
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const selectedDepartment = departments.find(d => d.id === selected)
	const selectedColor = selectedDepartment ? getDepartmentColor(selectedDepartment.id) : null

	return (
		<div>
			<header className="mb-6">
				<h1 className="text-2xl font-bold tracking-tight">Сотрудники</h1>
				<p className="text-sm text-zinc-500 mt-0.5">
					Выберите отдел слева и заполните его сотрудников. Руководители отмечаются короной.
				</p>
			</header>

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
								<span className="text-sm text-zinc-400">
									· {workers.length} чел.
								</span>
							</div>

							{workers.length === 0 ? (
								<div className="text-center text-zinc-500 py-8">
									<UserRound className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
									В этом отделе пока нет сотрудников
								</div>
							) : (
								<ul className="flex flex-col gap-2 mb-5">
									{workers.map((worker, i) => {
										const chief = isChief(worker)
										return (
											<motion.li
												key={worker.id}
												className={cn(
													'flex items-center gap-3 flex-wrap p-3 rounded-lg border bg-zinc-50/60',
													chief
														? 'border-amber-300 bg-amber-50/40 shadow-[inset_3px_0_0_0_#fbbf24]'
														: 'border-zinc-100'
												)}
												initial={{ opacity: 0, y: 6 }}
												animate={{ opacity: 1, y: 0 }}
												transition={{ delay: i * 0.03, duration: 0.18 }}
											>
												<div className="relative shrink-0">
													<div
														className={cn(
															'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold',
															selectedColor.avatar,
															chief &&
																'ring-2 ring-amber-400 ring-offset-2 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
														)}
													>
														{worker.lastName[0]}
														{worker.firstName[0]}
													</div>
													{chief && (
														<span
															className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gradient-to-br from-amber-300 to-yellow-500 ring-2 ring-white flex items-center justify-center shadow-sm"
															title={worker.Post?.name}
														>
															<Crown className="w-3 h-3 text-white" />
														</span>
													)}
												</div>
												<div className="min-w-0">
													<span
														className={cn(
															'font-medium block min-w-52',
															chief && 'text-amber-900'
														)}
													>
														{worker.lastName} {worker.firstName}{' '}
														{worker.patronymic}
													</span>
													{chief && (
														<span className="text-xs text-amber-600 font-medium">
															{worker.Post?.name}
														</span>
													)}
												</div>
												<select
													className="input ml-auto"
													value={worker.postId ?? ''}
													onChange={e => changePost(worker, e.target.value)}
												>
													<option value="">Без должности</option>
													{posts.map(post => (
														<option key={post.id} value={post.id}>
															{post.name}
														</option>
													))}
												</select>
												<button
													className="btn-icon"
													title="Удалить"
													onClick={() => removeWorker(worker)}
												>
													<Trash2 className="w-4 h-4" />
												</button>
											</motion.li>
										)
									})}
								</ul>
							)}

							<div className="border-t border-zinc-100 pt-4">
								<div className="text-sm font-medium text-zinc-600 mb-2">
									Новый сотрудник
								</div>
								<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2">
									<input
										className="input"
										value={form.lastName}
										placeholder="Фамилия *"
										onChange={e =>
											setForm({ ...form, lastName: e.target.value })
										}
									/>
									<input
										className="input"
										value={form.firstName}
										placeholder="Имя *"
										onChange={e =>
											setForm({ ...form, firstName: e.target.value })
										}
									/>
									<input
										className="input"
										value={form.patronymic}
										placeholder="Отчество"
										onChange={e =>
											setForm({ ...form, patronymic: e.target.value })
										}
									/>
									<select
										className="input"
										value={form.postId}
										onChange={e =>
											setForm({ ...form, postId: e.target.value })
										}
									>
										<option value="">Без должности</option>
										{posts.map(post => (
											<option key={post.id} value={post.id}>
												{post.name}
											</option>
										))}
									</select>
									<button className="btn btn-primary justify-center" onClick={addWorker}>
										<Plus className="w-4 h-4" />
										Добавить
									</button>
								</div>
							</div>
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
