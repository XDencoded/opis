import { useState } from 'react'
import { motion } from 'motion/react'
import {
	Check,
	Hash,
	MapPin,
	Pencil,
	Trash2,
	Undo2,
	UserRound,
	Wrench,
	X,
	ArchiveX,
	ArrowRightCircle,
	TriangleAlert,
	SearchX
} from 'lucide-react'

import { api } from '../../lib/api'
import type { Department, EmployeeOption, Item, Unit } from '../../types'
import { cn } from '../../lib/cn'
import { getDepartmentColor } from '../../lib/colors'
import { Avatar } from '../ui/Avatar'

interface UnitRowProps {
	unit: Unit
	items: Item[]
	departments: Department[]
	employees: EmployeeOption[]
	index: number
	onChanged: () => void
	onDeleted: () => void
	onError: (message: string) => void
}

export function UnitRow({
	unit,
	items,
	departments,
	employees,
	index,
	onChanged,
	onDeleted,
	onError
}: UnitRowProps) {
	const [editing, setEditing] = useState(false)
	const [busy, setBusy] = useState(false)
	const [form, setForm] = useState({
		itemId: String(unit.itemId),
		inventoryNumber: unit.inventoryNumber ?? '',
		location: unit.location ?? '',
		comment: unit.comment ?? '',
		employeeId: ''
	})

	const categoryColor = getDepartmentColor(unit.Item?.categoryId ?? 0)
	const selectedEditItem = items.find(item => item.id === +form.itemId)
	const editItemNeedsInventory = selectedEditItem?.needsInventoryNumber ?? false
	const holder = employees.find(e => e.id === unit.issuedTo)
	const holderColor = holder ? getDepartmentColor(holder.departmentId ?? 0) : null

	const status = unit.isWrittenOff
		? { label: 'Списан', cls: 'status-off' }
		: unit.isLost
			? { label: 'Потерян', cls: 'status-lost' }
			: unit.isBroken
			? { label: 'Сломан', cls: 'status-broken' }
			: unit.isIssued
				? { label: 'Выдан', cls: 'status-issued' }
				: { label: 'На складе', cls: 'status-on' }

	const startEdit = () => {
		setForm({
			itemId: String(unit.itemId),
			inventoryNumber: unit.inventoryNumber ?? '',
			location: unit.location ?? '',
			comment: unit.comment ?? '',
			employeeId: ''
		})
		setEditing(true)
	}

	const save = async () => {
		if (busy) return
		if (editItemNeedsInventory && !form.inventoryNumber.trim()) {
			onError(
				`Для товара «${selectedEditItem?.name ?? ''}» обязателен инвентарный номер (штучный учёт)`
			)
			return
		}
		setBusy(true)
		try {
			await api.units.update(unit.id, {
				itemId: +form.itemId,
				inventoryNumber: editItemNeedsInventory
					? form.inventoryNumber.trim() || null
					: null,
				location: form.location.trim() || null,
				comment: form.comment.trim() || null
			})
			setEditing(false)
			onChanged()
		} catch (e) {
			onError((e as Error).message)
		} finally {
			setBusy(false)
		}
	}

	const move = async (
		action: 'issue' | 'return' | 'break' | 'repair' | 'writeoff' | 'lost'
	) => {
		if (busy) return
		if (action === 'issue' && !form.employeeId) {
			onError('Выберите сотрудника для выдачи')
			return
		}
		setBusy(true)
		try {
			await api.units.move(unit.id, {
				action,
				employeeId: action === 'issue' ? +form.employeeId : null
			})
			setEditing(false)
			onChanged()
		} catch (e) {
			onError((e as Error).message)
		} finally {
			setBusy(false)
		}
	}

	const remove = async () => {
		if (
			!confirm(
				`Удалить экземпляр «${unit.Item?.name ?? 'товар'}»${unit.inventoryNumber ? ` (инв. № ${unit.inventoryNumber})` : ''}?`
			)
		)
			return
		try {
			await api.units.remove(unit.id)
			onDeleted()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<>
			<motion.tr
				className={cn(
					'transition-colors',
					editing
						? 'bg-blue-50/50 ring-2 ring-inset ring-blue-400'
						: cn(
							'hover:bg-zinc-50/70',
							(unit.isWrittenOff || unit.isLost) && 'bg-zinc-50/40 text-zinc-400'
						)
				)}
				initial={{ opacity: 0, y: 6 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ delay: Math.min(index * 0.02, 0.3), duration: 0.15 }}
				layout
			>
				<td className="px-4 py-3">
					<div className="flex items-center gap-2.5">
						<span className={cn('w-1.5 h-8 rounded-full shrink-0', categoryColor.bar)} />
						<div className="min-w-0">
							<div
								className={cn(
									'font-semibold text-zinc-900 truncate max-w-56',
									unit.isWrittenOff && 'line-through text-zinc-400'
								)}
							>
								{unit.Item?.name ?? '—'}
							</div>
							{unit.Item?.Category?.name && (
								<div className="text-xs text-zinc-400">
									{unit.Item.Category.name}
								</div>
							)}
							{unit.comment && (
								<div className="text-xs text-zinc-400 italic truncate max-w-56" title={unit.comment}>
									{unit.comment}
								</div>
							)}
						</div>
					</div>
				</td>
				<td className="px-4 py-3">
					{unit.inventoryNumber ? (
						<span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-500 bg-zinc-100 rounded px-1.5 py-0.5">
							<Hash className="w-3 h-3" />
							{unit.inventoryNumber}
						</span>
					) : (
						<span className="text-zinc-300">—</span>
					)}
				</td>
				<td className="px-4 py-3">
					{unit.isIssued && holder ? (
						<span className="inline-flex items-center gap-2">
							<Avatar
								text={`${holder.lastName[0]}${holder.firstName[0]}`}
								className={cn('!w-6 !h-6 !text-[10px]', holderColor?.avatar)}
								isHead={holder.isHead}
								title={holder.isHead ? holder.Position?.name ?? 'Руководитель' : undefined}
							/>
							<span className="text-zinc-600 truncate max-w-40">
								{holder.lastName} {holder.firstName}
							</span>
						</span>
					) : unit.location ? (
						<span className="inline-flex items-center gap-1.5 text-zinc-500">
							<MapPin className="w-3.5 h-3.5" />
							{unit.location}
						</span>
					) : (
						<span className="inline-flex items-center gap-1.5 text-zinc-400">
							<UserRound className="w-3.5 h-3.5" />
							Свободен
						</span>
					)}
				</td>
				<td className="px-4 py-3">
					<span
						className={cn(
							'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
							status.cls
						)}
					>
						<span className="w-1.5 h-1.5 rounded-full bg-current" />
						{status.label}
					</span>
				</td>
				<td className="px-4 py-3">
					{editing ? (
						<div className="flex gap-1.5">
							<button
								className="btn-icon !p-1.5 rounded-lg text-emerald-600 hover:!bg-emerald-50"
								title="Сохранить"
								onClick={save}
							>
								<Check className="w-4 h-4" />
							</button>
							<button
								className="btn-icon !p-1.5 rounded-lg hover:!bg-zinc-100"
								title="Отмена"
								onClick={() => setEditing(false)}
							>
								<X className="w-4 h-4" />
							</button>
						</div>
					) : (
						<div className="flex gap-1.5">
							<button
								className="btn-icon !p-1.5 rounded-lg hover:!bg-blue-50 hover:!text-blue-600"
								title="Изменить"
								onClick={startEdit}
							>
								<Pencil className="w-4 h-4" />
							</button>
							<button
								className="btn-icon !p-1.5 rounded-lg hover:!bg-red-50 hover:!text-red-600"
								title="Удалить"
								onClick={remove}
							>
								<Trash2 className="w-4 h-4" />
							</button>
						</div>
					)}
				</td>
			</motion.tr>
			{editing && (
				<tr className="bg-blue-50/30">
					<td colSpan={5} className="px-4 pb-4">
						<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-3 mb-3">
							<label className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">Товар</span>
								<select
									className="input"
									value={form.itemId}
									onChange={e => setForm({ ...form, itemId: e.target.value })}
								>
									{items.map(item => (
										<option key={item.id} value={item.id}>
											{item.name}
											{item.Category?.name ? ` — ${item.Category.name}` : ''}
										</option>
									))}
								</select>
							</label>
							{editItemNeedsInventory && (
								<label className="block">
									<span className="block text-xs font-medium text-zinc-500 mb-1">
										Инвентарный номер *
									</span>
									<input
										className="input font-mono"
										value={form.inventoryNumber}
										onChange={e =>
											setForm({ ...form, inventoryNumber: e.target.value })
										}
									/>
								</label>
							)}
							<label className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">
									Кабинет / место
								</span>
								<select
									className="input"
									value={departments.some(d => d.name === form.location) ? form.location : ''}
									onChange={e => setForm({ ...form, location: e.target.value })}
								>
									<option value="">—</option>
									{departments.map(department => (
										<option key={department.id} value={department.name}>
											{department.name}
										</option>
									))}
								</select>
							</label>
							<label className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">Комментарий</span>
								<input
									className="input"
									value={form.comment}
									onChange={e => setForm({ ...form, comment: e.target.value })}
								/>
							</label>
							<label className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">
									Сотрудник для выдачи
								</span>
								<select
									className="input"
									value={form.employeeId}
									onChange={e => setForm({ ...form, employeeId: e.target.value })}
								>
									<option value="">—</option>
									{employees.map(employee => (
										<option key={employee.id} value={employee.id}>
											{employee.lastName} {employee.firstName} ({employee.departmentName})
										</option>
									))}
								</select>
							</label>
						</div>
						{!editItemNeedsInventory && selectedEditItem && (
							<div className="text-xs text-zinc-500 mb-2">
								Учёт по количеству: выдача спишет 1 шт со склада (осталось{' '}
								{selectedEditItem.stockQuantity}), возврат вернёт
							</div>
						)}
						<div className="flex flex-wrap gap-2 text-xs">
							<button
								className="btn btn-ghost !py-1.5 text-emerald-700"
								disabled={busy || unit.isIssued || unit.isWrittenOff}
								title={
									unit.isIssued
										? 'Экземпляр уже выдан — сначала верните его'
										: 'Выберите сотрудника в поле выше'
								}
								onClick={() => move('issue')}
							>
								<ArrowRightCircle className="w-3.5 h-3.5" />
								Выдать
							</button>
							<button
								className="btn btn-ghost !py-1.5 text-blue-700"
								disabled={busy || !unit.isIssued}
								onClick={() => move('return')}
							>
								<Undo2 className="w-3.5 h-3.5" />
								Вернуть
							</button>
							<button
								className="btn btn-ghost !py-1.5 text-amber-700"
								disabled={busy || unit.isBroken || unit.isWrittenOff}
								onClick={() => move('break')}
							>
								<TriangleAlert className="w-3.5 h-3.5" />
								Сломался
							</button>
							<button
								className="btn btn-ghost !py-1.5 text-zinc-700"
								disabled={busy || (!unit.isBroken && !unit.isWrittenOff)}
								onClick={() => move('repair')}
							>
								<Wrench className="w-3.5 h-3.5" />
								Ремонт
							</button>
							<button
								className="btn btn-ghost !py-1.5 text-red-700"
								disabled={busy || unit.isWrittenOff}
								onClick={() => move('writeoff')}
							>
								<ArchiveX className="w-3.5 h-3.5" />
								Списать
							</button>
							<button
								className="btn btn-ghost !py-1.5 text-orange-700"
								disabled={busy || unit.isLost || unit.isWrittenOff}
								onClick={() => move('lost')}
							>
								<SearchX className="w-3.5 h-3.5" />
								Потерян
							</button>
						</div>
					</td>
				</tr>
			)}
		</>
	)
}
