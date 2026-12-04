import { useState } from 'react'
import { motion } from 'motion/react'
import {
	Briefcase,
	Building2,
	ClipboardList,
	History,
	LayoutDashboard,
	Link2,
	PanelLeftClose,
	PanelLeftOpen,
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
	| 'units'
	| 'movements'

const nav: { id: Page; label: string; icon: typeof Link2 }[] = [
	{ id: 'home', label: 'Главная', icon: LayoutDashboard },
	{ id: 'departments', label: 'Отделы', icon: Building2 },
	{ id: 'positions', label: 'Должности', icon: Briefcase },
	{ id: 'employees', label: 'Сотрудники', icon: Users },
	{ id: 'categories', label: 'Категории', icon: Tags },
	{ id: 'units', label: 'Учёт', icon: ClipboardList },
	{ id: 'movements', label: 'Журнал', icon: History }
]

const STORAGE_KEY = 'opis-sidebar-collapsed'

function readInitialCollapsed(): boolean {
	try {
		const stored = localStorage.getItem(STORAGE_KEY)
		if (stored === 'false') return false
	} catch {
		// localStorage недоступен — остаёмся свёрнутыми
	}
	return true
}

interface SidebarProps {
	page: Page
	onNavigate: (page: Page) => void
}

export function Sidebar({ page, onNavigate }: SidebarProps) {
	const [collapsed, setCollapsed] = useState(readInitialCollapsed)

	const toggle = () => {
		const next = !collapsed
		setCollapsed(next)
		try {
			localStorage.setItem(STORAGE_KEY, String(next))
		} catch {
			// игнорируем недоступный localStorage
		}
	}

	return (
		<motion.aside
			className="shrink-0 bg-zinc-900 flex flex-col p-3 sticky top-0 h-screen overflow-y-auto"
			animate={{ width: collapsed ? 68 : 256 }}
			transition={{ duration: 0.2, ease: 'easeOut' }}
		>
			<div
				className={cn(
					'flex items-center gap-2.5 px-2 py-4 mb-3',
					collapsed && 'justify-center px-0'
				)}
			>
				<div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
					<Link2 className="w-5 h-5 text-white" />
				</div>
				{!collapsed && (
					<div className="min-w-0">
						<div className="text-white font-semibold leading-tight">Учёт</div>
						<div className="text-zinc-500 text-xs">Локальный складской учёт</div>
					</div>
				)}
			</div>

			<nav className="flex flex-col gap-1">
				{nav.map(({ id, label, icon: Icon }) => (
					<button
						key={id}
						className={cn('nav-item', page === id && 'nav-item-active', collapsed && 'justify-center')}
						onClick={() => onNavigate(id)}
						title={collapsed ? label : undefined}
					>
						<Icon className="w-4 h-4 shrink-0" />
						{!collapsed && label}
					</button>
				))}
			</nav>

			<div className="mt-auto flex flex-col gap-1 pt-4">
				<button
					className="nav-item justify-center text-zinc-400 hover:text-white"
					onClick={toggle}
					title={collapsed ? 'Развернуть меню' : 'Свернуть меню'}
				>
					{collapsed ? (
						<PanelLeftOpen className="w-4 h-4 shrink-0" />
					) : (
						<>
							<PanelLeftClose className="w-4 h-4 shrink-0" />
							Свернуть
						</>
					)}
				</button>
				{!collapsed && (
					<div className="px-2 pt-2 text-[11px] text-zinc-600">
						Локальная версия · без авторизации
					</div>
				)}
			</div>
		</motion.aside>
	)
}
