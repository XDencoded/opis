import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
	ArchiveX,
	Briefcase,
	Building2,
	Crown,
	Layers,
	Package,
	Tags,
	Users
} from 'lucide-react'

import { api } from '../api'
import type { Category, Department, Item, Post } from '../types'
import { getDepartmentColor } from '../utils/colors'

interface Props {
	onError: (message: string) => void
}

export function HomePage({ onError }: Props) {
	const [departments, setDepartments] = useState<Department[]>([])
	const [posts, setPosts] = useState<Post[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [items, setItems] = useState<Item[]>([])

	const load = useCallback(async () => {
		try {
			const [departmentsData, postsData, categoriesData, itemsData] =
				await Promise.all([
					api.departments.list(),
					api.posts.list(),
					api.categories.list(),
					api.items.list()
				])
			setDepartments(departmentsData)
			setPosts(postsData)
			setCategories(categoriesData)
			setItems(itemsData)
		} catch (e) {
			onError((e as Error).message)
		}
	}, [onError])

	useEffect(() => {
		load()
	}, [load])

	const workerCount = useMemo(
		() => departments.reduce((sum, d) => sum + (d._count?.Workers ?? 0), 0),
		[departments]
	)
	const writtenOffCount = useMemo(() => items.filter(i => i.isOff).length, [items])
	const onBalanceCount = items.length - writtenOffCount
	const writeOffPercent =
		items.length > 0 ? Math.round((writtenOffCount / items.length) * 100) : 0

	const stats = [
		{ label: 'Отделы', value: departments.length, icon: Building2, accent: 'bg-blue-50 text-blue-600' },
		{ label: 'Сотрудники', value: workerCount, icon: Users, accent: 'bg-emerald-50 text-emerald-600' },
		{ label: 'Должности', value: posts.length, icon: Briefcase, accent: 'bg-violet-50 text-violet-600' },
		{ label: 'Категории', value: categories.length, icon: Tags, accent: 'bg-amber-50 text-amber-600' },
		{ label: 'Товары', value: items.length, icon: Package, accent: 'bg-cyan-50 text-cyan-600' },
		{
			label: 'Списано',
			value: writtenOffCount,
			icon: ArchiveX,
			accent: 'bg-red-50 text-red-600'
		}
	]

	const maxWorkers = Math.max(
		1,
		...departments.map(d => d._count?.Workers ?? 0)
	)

	return (
		<div>
			<header className="mb-6">
				<h1 className="text-2xl font-bold tracking-tight">Главная</h1>
				<p className="text-sm text-zinc-500 mt-0.5">
					Общая статистика складского учёта.
				</p>
			</header>

			<motion.div
				className="card p-6 mb-5 overflow-hidden relative bg-gradient-to-br from-zinc-900 to-zinc-800 border-zinc-900"
				initial={{ opacity: 0, y: 10 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.25 }}
			>
				<div className="absolute -right-10 -top-10 w-56 h-56 rounded-full bg-white/5" />
				<div className="absolute -right-20 -bottom-24 w-72 h-72 rounded-full bg-white/5" />
				<div className="relative flex flex-wrap items-end gap-x-12 gap-y-6">
					<div>
						<div className="text-sm text-zinc-400 mb-1">Всего товаров на учёте</div>
						<div className="text-5xl font-bold text-white leading-none">
							{items.length}
						</div>
					</div>
					<div>
						<div className="text-sm text-zinc-400 mb-1">На балансе</div>
						<div className="text-3xl font-bold text-emerald-400 leading-none">
							{onBalanceCount}
						</div>
					</div>
					<div>
						<div className="text-sm text-zinc-400 mb-1">Списано</div>
						<div className="text-3xl font-bold text-red-400 leading-none">
							{writtenOffCount}
						</div>
					</div>
					<div className="ml-auto text-right">
						<div className="text-sm text-zinc-400 mb-1">Процент списания</div>
						<div className="text-3xl font-bold text-white leading-none">
							{writeOffPercent}%
						</div>
						<div className="w-40 h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden">
							<motion.div
								className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-red-400"
								initial={{ width: 0 }}
								animate={{ width: `${writeOffPercent}%` }}
								transition={{ duration: 0.6, delay: 0.2 }}
							/>
						</div>
					</div>
				</div>
			</motion.div>

			<div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-5">
				{stats.map(({ label, value, icon: Icon, accent }, i) => (
					<motion.div
						key={label}
						className="card p-4"
						initial={{ opacity: 0, y: 8 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.05 + i * 0.05, duration: 0.2 }}
					>
						<div
							className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${accent}`}
						>
							<Icon className="w-4.5 h-4.5" />
						</div>
						<div className="text-2xl font-bold leading-none">{value}</div>
						<div className="text-sm text-zinc-500 mt-1">{label}</div>
					</motion.div>
				))}
			</div>

			<div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
				<div className="card p-5">
					<div className="flex items-center gap-2 mb-4">
						<Building2 className="w-4.5 h-4.5 text-zinc-400" />
						<h2 className="font-semibold">Сотрудники по отделам</h2>
					</div>
					{departments.length === 0 ? (
						<p className="text-sm text-zinc-400 py-4 text-center">
							Отделов пока нет
						</p>
					) : (
						<ul className="flex flex-col gap-3">
							{departments.map((department, i) => {
								const color = getDepartmentColor(department.id)
								const count = department._count?.Workers ?? 0
								return (
									<motion.li
										key={department.id}
										className="flex items-center gap-3"
										initial={{ opacity: 0, x: -8 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ delay: i * 0.04, duration: 0.2 }}
									>
										<span
											className={`w-2.5 h-2.5 rounded-full shrink-0 ${color.dot}`}
										/>
										<span className="text-sm text-zinc-700 truncate flex-1 min-w-0">
											{department.name}
										</span>
										<div className="w-32 h-2 rounded-full bg-zinc-100 overflow-hidden shrink-0">
											<motion.div
												className={`h-full rounded-full ${color.bar}`}
												initial={{ width: 0 }}
												animate={{ width: `${(count / maxWorkers) * 100}%` }}
												transition={{ duration: 0.5, delay: 0.15 + i * 0.04 }}
											/>
										</div>
										<span className="text-sm font-semibold text-zinc-500 w-8 text-right shrink-0">
											{count}
										</span>
									</motion.li>
								)
							})}
						</ul>
					)}
				</div>

				<div className="card p-5">
					<div className="flex items-center gap-2 mb-4">
						<Layers className="w-4.5 h-4.5 text-zinc-400" />
						<h2 className="font-semibold">Товары по категориям</h2>
					</div>
					{categories.length === 0 ? (
						<p className="text-sm text-zinc-400 py-4 text-center">
							Категорий пока нет
						</p>
					) : (
						<ul className="flex flex-col gap-3">
							{categories.map((category, i) => {
								const color = getDepartmentColor(category.id)
								const count = items.filter(item => item.categoryId === category.id)
									.length
								return (
									<motion.li
										key={category.id}
										className="flex items-center gap-3"
										initial={{ opacity: 0, x: -8 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ delay: i * 0.04, duration: 0.2 }}
									>
										<span
											className={`w-2.5 h-2.5 rounded-full shrink-0 ${color.dot}`}
										/>
										<span className="text-sm text-zinc-700 truncate flex-1 min-w-0">
											{category.name}
										</span>
										<div className="w-32 h-2 rounded-full bg-zinc-100 overflow-hidden shrink-0">
											<motion.div
												className={`h-full rounded-full ${color.bar}`}
												initial={{ width: 0 }}
												animate={{
													width: `${
														items.length > 0
															? (count / items.length) * 100
															: 0
													}%`
												}}
												transition={{ duration: 0.5, delay: 0.15 + i * 0.04 }}
											/>
										</div>
										<span className="text-sm font-semibold text-zinc-500 w-8 text-right shrink-0">
											{count}
										</span>
									</motion.li>
								)
							})}
						</ul>
					)}
					<div className="flex items-center gap-2 mt-5 pt-4 border-t border-zinc-100">
						<Crown className="w-4 h-4 text-amber-500" />
						<span className="text-sm text-zinc-500">
							Руководители отмечаются золотой рамкой на странице «Сотрудники»
						</span>
					</div>
				</div>
			</div>
		</div>
	)
}
