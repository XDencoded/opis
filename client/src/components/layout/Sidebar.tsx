import { Building2, Briefcase, ClipboardList, Inbox, LayoutDashboard, Package, Tags, Users } from 'lucide-react'

import { cn } from '../../lib/cn'

export type Page =
	| 'home'
	| 'departments'
	| 'workers'
	| 'posts'
	| 'categories'
	| 'products'
	| 'items'

const nav: { id: Page; label: string; icon: typeof Inbox }[] = [
	{ id: 'home', label: 'Главная', icon: LayoutDashboard },
	{ id: 'departments', label: 'Отделы', icon: Building2 },
	{ id: 'workers', label: 'Сотрудники', icon: Users },
	{ id: 'posts', label: 'Должности', icon: Briefcase },
	{ id: 'categories', label: 'Категории', icon: Tags },
	{ id: 'products', label: 'Товары', icon: Package },
	{ id: 'items', label: 'Учёт', icon: ClipboardList }
]

interface SidebarProps {
	page: Page
	onNavigate: (page: Page) => void
}

export function Sidebar({ page, onNavigate }: SidebarProps) {
	return (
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
						onClick={() => onNavigate(id)}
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
	)
}
