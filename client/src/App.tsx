import { useState } from 'react'

import { CategoriesTab } from './components/CategoriesTab'
import { DepartmentsTab } from './components/DepartmentsTab'
import { ItemsTab } from './components/ItemsTab'
import { PostsTab } from './components/PostsTab'

type Tab = 'departments' | 'posts' | 'categories' | 'items'

const tabs: { id: Tab; label: string }[] = [
	{ id: 'departments', label: 'Отделы' },
	{ id: 'posts', label: 'Должности' },
	{ id: 'categories', label: 'Категории' },
	{ id: 'items', label: 'Товары' }
]

export default function App() {
	const [tab, setTab] = useState<Tab>('departments')
	const [error, setError] = useState<string | null>(null)

	return (
		<main className="container">
			<h1>Учёт</h1>

			{error && (
				<div className="error" onClick={() => setError(null)}>
					{error} <span className="muted">(нажмите, чтобы скрыть)</span>
				</div>
			)}

			<div className="tabs">
				{tabs.map(({ id, label }) => (
					<button
						key={id}
						className={tab === id ? 'active' : ''}
						onClick={() => {
							setError(null)
							setTab(id)
						}}
					>
						{label}
					</button>
				))}
			</div>

			{tab === 'departments' && <DepartmentsTab onError={setError} />}
			{tab === 'posts' && <PostsTab onError={setError} />}
			{tab === 'categories' && <CategoriesTab onError={setError} />}
			{tab === 'items' && <ItemsTab onError={setError} />}
		</main>
	)
}
