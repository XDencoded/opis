import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
	Building2,
	Briefcase,
	Inbox,
	LayoutDashboard,
	Package,
	Tags,
	Users
} from 'lucide-react'

import { CategoriesPage } from './pages/CategoriesPage'
import { DepartmentsPage } from './pages/DepartmentsPage'
import { HomePage } from './pages/HomePage'
import { ItemsPage } from './pages/ItemsPage'
import { PostsPage } from './pages/PostsPage'
import { WorkersPage } from './pages/WorkersPage'
import { cn } from './utils/cn'

type Page = 'home' | 'departments' | 'workers' | 'posts' | 'categories' | 'items'

const nav = [
	{ id: 'home', label: 'Главная', icon: LayoutDashboard },
	{ id: 'departments', label: 'Отделы', icon: Building2 },
	{ id: 'workers', label: 'Сотрудники', icon: Users },
	{ id: 'posts', label: 'Должности', icon: Briefcase },
	{ id: 'categories', label: 'Категории', icon: Tags },
	{ id: 'items', label: 'Товары', icon: Package }
] as const

export default function App() {
	const [page, setPage] = useState<Page>('home')
	const [error, setError] = useState<string | null>(null)

	const pages: Record<Page, React.ReactNode> = {
		home: <HomePage onError={setError} />,
		departments: <DepartmentsPage onError={setError} />,
		workers: <WorkersPage onError={setError} />,
		posts: <PostsPage onError={setError} />,
		categories: <CategoriesPage onError={setError} />,
		items: <ItemsPage onError={setError} />
	}

	return (
		<div className="flex min-h-screen">
			<aside className="w-64 shrink-0 bg-zinc-900 flex flex-col p-4 sticky top-0 h-screen">
				<div className="flex items-center gap-2.5 px-2 py-4 mb-4">
					<div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
						<Inbox className="w-5 h-5 text-white" />
					</div>
					<div>
						<div className="text-white font-semibold leading-tight">Учёт</div>
						<div className="text-zinc-500 text-xs">Складской учёт</div>
					</div>
				</div>

				<nav className="flex flex-col gap-1">
					{nav.map(({ id, label, icon: Icon }) => (
						<button
							key={id}
							className={cn('nav-item', page === id && 'nav-item-active')}
							onClick={() => {
								setError(null)
								setPage(id)
							}}
						>
							<Icon className="w-4 h-4" />
							{label}
						</button>
					))}
				</nav>

				<div className="mt-auto px-2 text-[11px] text-zinc-600">
					Локальная версия · без авторизации
				</div>
			</aside>

			<main className="flex-1 min-w-0 p-8">
				{error && (
					<div
						className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm cursor-pointer"
						onClick={() => setError(null)}
					>
						{error} <span className="text-red-400">(нажмите, чтобы скрыть)</span>
					</div>
				)}

				<AnimatePresence mode="wait">
					<motion.div
						key={page}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -6 }}
						transition={{ duration: 0.18, ease: 'easeOut' }}
					>
						{pages[page]}
					</motion.div>
				</AnimatePresence>
			</main>
		</div>
	)
}
