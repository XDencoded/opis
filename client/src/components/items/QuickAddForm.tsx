import { useState } from 'react'
import { ClipboardList } from 'lucide-react'

import { api } from '../../lib/api'
import type { Product, WorkerOption } from '../../types'

interface QuickAddFormProps {
	products: Product[]
	workers: WorkerOption[]
	onCreated: () => void
	onError: (message: string) => void
}

const emptyForm = {
	productId: '',
	sku: '',
	comment: '',
	workerId: '',
	responsibleId: '',
	isOff: false
}

export function QuickAddForm({ products, workers, onCreated, onError }: QuickAddFormProps) {
	const [form, setForm] = useState(emptyForm)
	const [busy, setBusy] = useState(false)

	const ready = form.productId && !busy

	const submit = async () => {
		if (!ready) return
		setBusy(true)
		try {
			await api.items.create({
				productId: +form.productId,
				sku: form.sku.trim() || undefined,
				comment: form.comment.trim() || undefined,
				workerId: form.workerId ? +form.workerId : null,
				responsibleId: form.responsibleId ? +form.responsibleId : null,
				isOff: form.isOff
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
			<div className="text-sm font-medium text-zinc-700 mb-3 flex items-center gap-2">
				<ClipboardList className="w-4 h-4 text-amber-500" />
				Добавить запись — выберите товар из справочника
			</div>
			<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
				<select
					className="input sm:col-span-2"
					value={form.productId}
					onChange={e => setForm({ ...form, productId: e.target.value })}
				>
					<option value="">Товар * (создаётся на странице «Товары»)</option>
					{products.map(product => (
						<option key={product.id} value={product.id}>
							{product.name}
							{product.Category?.name ? ` — ${product.Category.name}` : ''}
						</option>
					))}
				</select>
				<input
					className="input"
					value={form.sku}
					placeholder="Артикул (SKU), необязательно"
					onChange={e => setForm({ ...form, sku: e.target.value })}
				/>
				<input
					className="input"
					value={form.comment}
					placeholder="Комментарий (например: не работает кнопка)"
					onChange={e => setForm({ ...form, comment: e.target.value })}
				/>
				<select
					className="input"
					value={form.workerId}
					onChange={e => setForm({ ...form, workerId: e.target.value })}
				>
					<option value="">У кого: свободен</option>
					{workers.map(worker => (
						<option key={worker.id} value={worker.id}>
							{worker.lastName} {worker.firstName} ({worker.departmentName})
						</option>
					))}
				</select>
				<select
					className="input"
					value={form.responsibleId}
					onChange={e => setForm({ ...form, responsibleId: e.target.value })}
				>
					<option value="">Ответственный: не назначен</option>
					{workers.map(worker => (
						<option key={worker.id} value={worker.id}>
							{worker.lastName} {worker.firstName} ({worker.departmentName})
						</option>
					))}
				</select>
				<label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm cursor-pointer">
					<input
						type="checkbox"
						className="accent-zinc-900"
						checked={form.isOff}
						onChange={e => setForm({ ...form, isOff: e.target.checked })}
					/>
					Списан
				</label>
				<button
					className="btn btn-primary justify-center disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={!ready}
					onClick={submit}
				>
					<ClipboardList className="w-4 h-4" />
					{busy ? 'Добавляю…' : 'Добавить в учёт'}
				</button>
			</div>
			{products.length === 0 && (
				<div className="text-xs text-zinc-500 mt-2">
					Сначала добавьте товар с количеством на странице «Товары» — единицы появятся здесь.
				</div>
			)}
		</div>
	)
}
