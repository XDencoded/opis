import { useState } from 'react'
import { Zap } from 'lucide-react'

import { api } from '../../lib/api'
import type { Category, WorkerOption } from '../../types'

interface QuickAddFormProps {
	categories: Category[]
	workers: WorkerOption[]
	onCreated: () => void
	onError: (message: string) => void
}

const emptyForm = {
	productName: '',
	categoryId: '',
	quantity: '1',
	sku: '',
	comment: '',
	workerId: '',
	responsibleId: '',
	isOff: false
}

export function QuickAddForm({ categories, workers, onCreated, onError }: QuickAddFormProps) {
	const [form, setForm] = useState(emptyForm)
	const [busy, setBusy] = useState(false)

	const quantity = Math.max(1, Math.min(+form.quantity || 1, 500))
	const ready = form.productName.trim() && form.categoryId && !busy

	const submit = async () => {
		if (!ready) return
		setBusy(true)
		try {
			await api.items.bulk({
				productName: form.productName.trim(),
				categoryId: +form.categoryId,
				quantity,
				sku: quantity === 1 ? form.sku.trim() || undefined : undefined,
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
				<Zap className="w-4 h-4 text-amber-500" />
				Быстрое добавление — название и количество
			</div>
			<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
				<input
					className="input"
					value={form.productName}
					placeholder="Название товара * (например, Моноблок)"
					onChange={e => setForm({ ...form, productName: e.target.value })}
				/>
				<select
					className="input"
					value={form.categoryId}
					onChange={e => setForm({ ...form, categoryId: e.target.value })}
				>
					<option value="">Категория *</option>
					{categories.map(category => (
						<option key={category.id} value={category.id}>
							{category.name}
						</option>
					))}
				</select>
				<input
					className="input"
					type="number"
					min={1}
					max={500}
					value={form.quantity}
					placeholder="Количество *"
					onChange={e => setForm({ ...form, quantity: e.target.value })}
				/>
				<input
					className="input"
					value={form.sku}
					placeholder={quantity === 1 ? 'Артикул (SKU)' : 'Артикул только для 1 шт.'}
					disabled={quantity > 1}
					onChange={e => setForm({ ...form, sku: e.target.value })}
				/>
				<input
					className="input sm:col-span-2"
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
					className="btn btn-primary justify-center sm:col-span-2 disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={!ready}
					onClick={submit}
				>
					<Zap className="w-4 h-4" />
					{busy ? 'Добавляю…' : `Добавить ${quantity > 1 ? `${quantity} шт.` : 'товар'}`}
				</button>
			</div>
		</div>
	)
}
