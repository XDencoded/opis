import { useState } from 'react'
import { Plus } from 'lucide-react'

import { api } from '../../lib/api'
import type { Item } from '../../types'

interface UnitAddFormProps {
	items: Item[]
	onCreated: () => void
	onError: (message: string) => void
}

const emptyForm = { itemId: '', inventoryNumber: '', serialNumber: '', location: '', comment: '' }

export function UnitAddForm({ items, onCreated, onError }: UnitAddFormProps) {
	const [form, setForm] = useState(emptyForm)
	const [busy, setBusy] = useState(false)

	const add = async () => {
		if (!form.itemId || busy) return
		setBusy(true)
		try {
			await api.units.create({
				itemId: +form.itemId,
				inventoryNumber: form.inventoryNumber.trim() || undefined,
				serialNumber: form.serialNumber.trim() || undefined,
				location: form.location.trim() || undefined,
				comment: form.comment.trim() || undefined
			})
			setForm(emptyForm)
			onCreated()
		} catch (e) {
			onError((e as Error).message)
		} finally {
			setBusy(false)
		}
	}

	return (
		<div className="card p-4 mb-5 border-amber-200/70 bg-gradient-to-br from-amber-50/40 to-white">
			<div className="text-sm font-medium text-zinc-700 mb-3">
				Добавить экземпляр в учёт
			</div>
			<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-2">
				<select
					className="input"
					value={form.itemId}
					onChange={e => setForm({ ...form, itemId: e.target.value })}
				>
					<option value="">Товар * (из справочника «Товары»)</option>
					{items.map(item => (
						<option key={item.id} value={item.id}>
							{item.name}
							{item.Category?.name ? ` — ${item.Category.name}` : ''}
						</option>
					))}
				</select>
				<input
					className="input"
					value={form.inventoryNumber}
					placeholder="Инвентарный номер"
					onChange={e => setForm({ ...form, inventoryNumber: e.target.value })}
				/>
				<input
					className="input"
					value={form.serialNumber}
					placeholder="Серийный номер"
					onChange={e => setForm({ ...form, serialNumber: e.target.value })}
				/>
				<input
					className="input"
					value={form.location}
					placeholder="Кабинет / место"
					onChange={e => setForm({ ...form, location: e.target.value })}
				/>
				<input
					className="input"
					value={form.comment}
					placeholder="Комментарий"
					onChange={e => setForm({ ...form, comment: e.target.value })}
				/>
				<button
					className="btn btn-primary justify-center disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={!form.itemId || busy}
					onClick={add}
				>
					<Plus className="w-4 h-4" />
					{busy ? 'Добавляю…' : 'Добавить'}
				</button>
			</div>
			{items.length === 0 && (
				<div className="text-xs text-zinc-500 mt-2">
					Сначала создайте товар на странице «Товары».
				</div>
			)}
		</div>
	)
}
