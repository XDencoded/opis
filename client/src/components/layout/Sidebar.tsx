import {
	Boxes,
	Briefcase,
	Building2,
	ClipboardList,
	History,
	LayoutDashboard,
	Layers,
	Link2,
	Tags,
	Users
} from 'lucide-react'

import { cn } from '../../lib/cn'

export type Page =
	| 'home'
	| 'departments'
	| 'employees'
	| 'positions'
	| 'categories'
	| 'items'
	| 'units'
	| 'kits'
	| 'movements'

const nav: { id: Page; label: string; icon: typeof Link2 }[] = [
	{ id: 'home', label: 'Главная', icon: LayoutDashboard },
	{ id: 'departments', label: 'Отделы', icon: Building2 },
	{ id: 'employees', label: 'Сотрудники', icon: Users },
	{ id: 'positions', label: 'Должности', icon: Briefcase },
	{ id: 'categories', label: 'Категории', icon: Tags },
	{ id: 'items', label: 'Товары', icon: Layers },
	{ id: 'units', label: 'Учёт', icon: ClipboardList },
	{ id: 'kits', label: 'Комплекты', icon: Boxes },
	{ id: 'movements', label: 'Журнал', icon: History }
]

interface SidebarProps {
	page: Page
	onNavigate: (page: Page) => void
}

export function Sidebar({ page, onNavigate }: SidebarProps) {
	return (
		<aside className="w-64 shrink-0 bg-zinc-900 flex flex-col p-4 sticky top-0 h-screen overflow-y-auto">
			<div className="flex items-center gap-2.5 px-2 py-4 mb-4">
				<div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
					<Link2 className="w-5 h-5 text-white" />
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

			<div className="mt-auto px-2 pt-4 text-[11px] text-zinc-600">
				Локальная версия · без авторизации
			</div>
		</aside>
	)
}
