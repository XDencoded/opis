import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

import { Sidebar } from './components/layout/Sidebar'
import type { Page } from './components/layout/Sidebar'
import { CategoriesScreen } from './screens/CategoriesScreen'
import { DepartmentsScreen } from './screens/DepartmentsScreen'
import { EmployeesScreen } from './screens/EmployeesScreen'
import { HomeScreen } from './screens/HomeScreen'
import { ItemsScreen } from './screens/ItemsScreen'
import { KitsScreen } from './screens/KitsScreen'
import { MovementsScreen } from './screens/MovementsScreen'
import { PositionsScreen } from './screens/PositionsScreen'
import { UnitsScreen } from './screens/UnitsScreen'

export default function App() {
	const [page, setPage] = useState<Page>('home')
	const [error, setError] = useState<string | null>(null)

	const screens: Record<Page, React.ReactNode> = {
		home: <HomeScreen onError={setError} />,
		departments: <DepartmentsScreen onError={setError} />,
		employees: <EmployeesScreen onError={setError} />,
		positions: <PositionsScreen onError={setError} />,
		categories: <CategoriesScreen onError={setError} />,
		items: <ItemsScreen onError={setError} />,
		units: <UnitsScreen onError={setError} />,
		kits: <KitsScreen onError={setError} />,
		movements: <MovementsScreen onError={setError} />
	}

	return (
		<div className="flex min-h-screen">
			<Sidebar page={page} onNavigate={setPage} />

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
						{screens[page]}
					</motion.div>
				</AnimatePresence>
			</main>
		</div>
	)
}
