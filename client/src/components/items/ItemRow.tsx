import { useState } from 'react'
import { motion } from 'motion/react'
import {
	Check,
	Hash,
	MessageSquareText,
	Pencil,
	Trash2,
	UserRound,
	Wrench,
	X
} from 'lucide-react'

import { api } from '../../lib/api'
import type { Item, Product, WorkerOption } from '../../types'
import { cn } from '../../lib/cn'
import { getDepartmentColor } from '../../lib/colors'
import { Avatar } from '../ui/Avatar'
import { StatusPill } from '../ui/StatusPill'

interface ItemRowProps {
	item: Item
	products: Product[]
	workers: WorkerOption[]
	index: number
	onChanged: () => void
	onDeleted: () => void
	onError: (message: string) => void
}

export function ItemRow({
	item,
	products,
	workers,
	index,
	onChanged,
	onDeleted,
	onError
}: ItemRowProps) {
	const [editing, setEditing] = useState(false)
	const [saving, setSaving] = useState(false)
	const [form, setForm] = useState({
		productId: String(item.productId),
		sku: item.sku,
		comment: item.comment,
		workerId: item.workerId === null ? '' : String(item.workerId),
		responsibleId: item.responsibleId === null ? '' : String(item.responsibleId),
		isOff: item.isOff
	})

	const categoryColor = getDepartmentColor(item.Product?.categoryId ?? 0)
	const holder = workers.find(w => w.id === item.workerId)
	const responsible = workers.find(w => w.id === item.responsibleId)
	const holderColor = holder ? getDepartmentColor(holder.departmentId) : null
	const responsibleColor = responsible
		? getDepartmentColor(responsible.departmentId)
		: null

	const startEdit = () => {
		setForm({
			productId: String(item.productId),
			sku: item.sku,
			comment: item.comment,
			workerId: item.workerId === null ? '' : String(item.workerId),
			responsibleId: item.responsibleId === null ? '' : String(item.responsibleId),
			isOff: item.isOff
		})
		setEditing(true)
	}

	const cancelEdit = () => setEditing(false)

	const save = async () => {
		if (saving) return
		setSaving(true)
		try {
			await api.items.update(item.id, {
				productId: +form.productId,
				sku: form.sku.trim(),
				comment: form.comment.trim(),
				workerId: form.workerId ? +form.workerId : null,
				responsibleId: form.responsibleId ? +form.responsibleId : null,
				isOff: form.isOff
			})
			setEditing(false)
			onChanged()
		} catch (e) {
			onError((e as Error).message)
		} finally {
			setSaving(false)
		}
	}

	const remove = async () => {
		if (
			!confirm(
				`Удалить «${item.Product?.name ?? 'товар'}»${item.sku ? ` (${item.sku})` : ''}?`
			)
		)
			return
		try {
			await api.items.remove(item.id)
			onDeleted()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<motion.tr
			className={cn(
				'transition-colors',
				editing
					? 'bg-blue-50/50 ring-2 ring-inset ring-blue-400'
					: cn('hover:bg-zinc-50/70', item.isOff && 'bg-zinc-50/40 text-zinc-400')
			)}
			initial={{ opacity: 0, y: 6 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: Math.min(index * 0.02, 0.3), duration: 0.15 }}
			layout
		>
			<td className="px-4 py-3">
				{editing ? (
					<select
						className="input min-w-52"
						value={form.productId}
						onChange={e => setForm({ ...form, productId: e.target.value })}
					>
						{products.map(product => (
							<option key={product.id} value={product.id}>
								{product.name} ({product.Category?.name})
							</option>
						))}
					</select>
				) : (
					<div className="flex items-center gap-2.5">
						<span className={cn('w-1.5 h-8 rounded-full shrink-0', categoryColor.bar)} />
						<div className="min-w-0">
							<div
								className={cn(
									'font-semibold text-zinc-900 truncate max-w-56',
									item.isOff && 'line-through text-zinc-400'
								)}
							>
								{item.Product?.name ?? '—'}
							</div>
							{item.comment && (
								<div
									className="text-xs text-zinc-400 truncate max-w-56 flex items-center gap-1"
									title={item.comment}
								>
									<MessageSquareText className="w-3 h-3 shrink-0" />
									{item.comment}
								</div>
							)}
						</div>
					</div>
				)}
			</td>
			<td className="px-4 py-3">
				{editing ? (
					<input
						className="input w-28"
						value={form.sku}
						placeholder="SKU"
						onChange={e => setForm({ ...form, sku: e.target.value })}
					/>
				) : item.sku ? (
					<span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-500 bg-zinc-100 rounded px-1.5 py-0.5">
						<Hash className="w-3 h-3" />
						{item.sku}
					</span>
				) : (
					<span className="text-zinc-300">—</span>
				)}
			</td>
			<td className="px-4 py-3">
				<span
					className={cn('badge border', categoryColor.badge, item.isOff && 'opacity-60')}
				>
					{item.Product?.Category?.name ?? '—'}
				</span>
			</td>
			<td className="px-4 py-3">
				{editing ? (
					<select
						className="input min-w-48"
						value={form.workerId}
						onChange={e => setForm({ ...form, workerId: e.target.value })}
					>
						<option value="">Свободен</option>
						{workers.map(worker => (
							<option key={worker.id} value={worker.id}>
								{worker.lastName} {worker.firstName} ({worker.departmentName})
							</option>
						))}
					</select>
				) : holder ? (
					<span className="inline-flex items-center gap-2">
						<Avatar
							text={`${holder.lastName[0]}${holder.firstName[0]}`}
							className={cn('!w-6 !h-6 !text-[10px]', holderColor?.avatar)}
							chief={holder.isChief}
							title={holder.isChief ? holder.Post?.name ?? 'Руководитель' : undefined}
						/>
						<span className="text-zinc-600 truncate max-w-40">
							{holder.lastName} {holder.firstName}
						</span>
					</span>
				) : (
					<span className="inline-flex items-center gap-1.5 text-zinc-400">
						<UserRound className="w-3.5 h-3.5" />
						Свободен
					</span>
				)}
			</td>
			<td className="px-4 py-3">
				{editing ? (
					<select
						className="input min-w-48"
						value={form.responsibleId}
						onChange={e => setForm({ ...form, responsibleId: e.target.value })}
					>
						<option value="">Не назначен</option>
						{workers.map(worker => (
							<option key={worker.id} value={worker.id}>
								{worker.lastName} {worker.firstName} ({worker.departmentName})
							</option>
						))}
					</select>
				) : responsible ? (
					<span className="inline-flex items-center gap-2">
						<Avatar
							text={`${responsible.lastName[0]}${responsible.firstName[0]}`}
							className={cn('!w-6 !h-6 !text-[10px]', responsibleColor?.avatar)}
							chief={responsible.isChief}
							title={
								responsible.isChief
									? responsible.Post?.name ?? 'Руководитель'
									: undefined
							}
						/>
						<span className="text-zinc-600 truncate max-w-40">
							{responsible.lastName} {responsible.firstName}
						</span>
					</span>
				) : (
					<span className="inline-flex items-center gap-1.5 text-zinc-400">
						<Wrench className="w-3.5 h-3.5" />
						Не назначен
					</span>
				)}
			</td>
			<td className="px-4 py-3">
				{editing ? (
					<label
						className={cn(
							'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer border',
							form.isOff ? 'status-off' : 'status-on'
						)}
					>
						<input
							type="checkbox"
							className="accent-zinc-900"
							checked={form.isOff}
							onChange={e => setForm({ ...form, isOff: e.target.checked })}
						/>
						{form.isOff ? 'Списан' : 'На балансе'}
					</label>
				) : (
					<StatusPill isOff={item.isOff} />
				)}
			</td>
			<td className="px-4 py-3">
				<div className="flex items-center justify-end gap-1">
					{editing ? (
						<>
							<button
								className="btn-icon !p-1.5 bg-emerald-600 !text-white hover:!bg-emerald-700 rounded-lg"
								title="Сохранить"
								disabled={saving}
								onClick={save}
							>
								<Check className="w-4 h-4" />
							</button>
							<button
								className="btn-icon !p-1.5 hover:!bg-zinc-200 rounded-lg"
								title="Отмена"
								onClick={cancelEdit}
							>
								<X className="w-4 h-4" />
							</button>
						</>
					) : (
						<>
							<button
								className="btn-icon !p-1.5 hover:!bg-blue-50 hover:!text-blue-600 rounded-lg"
								title="Изменить"
								onClick={startEdit}
							>
								<Pencil className="w-4 h-4" />
							</button>
							<button
								className="btn-icon !p-1.5 hover:!bg-red-50 hover:!text-red-600 rounded-lg"
								title="Удалить"
								onClick={remove}
							>
								<Trash2 className="w-4 h-4" />
							</button>
						</>
					)}
				</div>
			</td>
		</motion.tr>
	)
}
