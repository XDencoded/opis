import { useCallback, useState } from 'react'
import { Boxes, Plus, Trash2, X } from 'lucide-react'

import { PageHeader } from '../components/layout/PageHeader'
import { EmptyState } from '../components/ui/EmptyState'
import { useCollection } from '../hooks/useCollection'
import { api } from '../lib/api'
import type { Kit, Unit } from '../types'

interface Props {
	onError: (message: string) => void
}

export function KitsScreen({ onError }: Props) {
	const fetcher = useCallback(async () => {
		const [kits, units] = await Promise.all([api.kits.list(), api.units.list()])
		return { kits, units }
	}, [])
	const { data, load } = useCollection(fetcher, onError)
	const [name, setName] = useState('')
	const [selections, setSelections] = useState<Record<number, string>>({})

	const kits = data?.kits ?? []
	const units = data?.units ?? []

	const unitLabel = (unit: Unit | null | undefined) =>
		unit
			? `${unit.Item?.name ?? 'товар'}${unit.inventoryNumber ? ` (инв. № ${unit.inventoryNumber})` : ''}`
			: 'экземпляр'

	const addKit = async () => {
		if (!name.trim()) return
		try {
			await api.kits.create(name.trim())
			setName('')
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const addComponent = async (kit: Kit) => {
		const unitId = selections[kit.id]
		if (!unitId) return
		try {
			await api.kits.addComponent(kit.id, +unitId)
			setSelections({ ...selections, [kit.id]: '' })
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const removeComponent = async (kitId: number, unitId: number) => {
		try {
			await api.kits.removeComponent(kitId, unitId)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const removeKit = async (kit: Kit) => {
		if (!confirm(`Удалить комплект «${kit.name}»? Экземпляры останутся в учёте.`)) return
		try {
			await api.kits.remove(kit.id)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div>
			<PageHeader
				title="Комплекты"
				subtitle="Группировка экземпляров техники, например «рабочее место: мышь + клавиатура»."
			/>

			<div className="card p-4 mb-5 flex items-center gap-3 flex-wrap">
				<input
					className="input flex-1 min-w-48"
					value={name}
					placeholder="Название комплекта * (например, Рабочее место)"
					onChange={e => setName(e.target.value)}
					onKeyDown={e => e.key === 'Enter' && addKit()}
				/>
				<button
					className="btn btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={!name.trim()}
					onClick={addKit}
				>
					<Plus className="w-4 h-4" />
					Создать комплект
				</button>
			</div>

			{kits.length === 0 ? (
				<div className="card">
					<EmptyState icon={Boxes} text="Комплектов пока нет" />
				</div>
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
					{kits.map(kit => (
						<div key={kit.id} className="card p-5">
							<div className="flex items-center gap-3 mb-3">
								<div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-cyan-50 text-cyan-600">
									<Boxes className="w-5 h-5" />
								</div>
								<div className="font-semibold min-w-0 break-words">{kit.name}</div>
								<button
									className="btn-icon !p-1.5 rounded-lg ml-auto hover:!bg-red-50 hover:!text-red-600 shrink-0"
									title="Удалить комплект"
									onClick={() => removeKit(kit)}
								>
									<Trash2 className="w-4 h-4" />
								</button>
							</div>

							{kit.Components && kit.Components.length > 0 ? (
								<ul className="flex flex-col gap-1.5 mb-3">
									{kit.Components.map(component => (
										<li
											key={component.unitId}
											className="flex items-center gap-2 text-sm text-zinc-600 bg-zinc-50 rounded-lg px-2.5 py-1.5"
										>
											<span className="truncate min-w-0 flex-1">
												{unitLabel(component.Unit)}
											</span>
											<button
												className="btn-icon !p-1 rounded-lg hover:!bg-red-50 hover:!text-red-600 shrink-0"
												title="Убрать из комплекта"
												onClick={() => removeComponent(kit.id, component.unitId)}
											>
												<X className="w-3.5 h-3.5" />
											</button>
										</li>
									))}
								</ul>
							) : (
								<p className="text-sm text-zinc-400 mb-3">Пустой комплект</p>
							)}

							<div className="flex gap-2">
								<select
									className="input"
									value={selections[kit.id] ?? ''}
									onChange={e =>
										setSelections({ ...selections, [kit.id]: e.target.value })
									}
								>
									<option value="">Выбрать экземпляр…</option>
									{units.map(unit => (
										<option key={unit.id} value={unit.id}>
											{unitLabel(unit)}
										</option>
									))}
								</select>
								<button
									className="btn btn-primary !px-3 shrink-0"
									disabled={!selections[kit.id]}
									onClick={() => addComponent(kit)}
								>
									<Plus className="w-4 h-4" />
								</button>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	)
}
