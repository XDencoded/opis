import { useState } from 'react'
import { motion } from 'motion/react'
import {
	ArchiveX,
	ArrowRightCircle,
	Check,
	Hash,
	Pencil,
	SearchX,
	Trash2,
	TriangleAlert,
	Undo2,
	UserRound,
	Wrench,
	X
} from 'lucide-react'

import { api } from '../../lib/api'
import type { Category, EmployeeOption, Unit, UnitAction } from '../../types'
import { cn } from '../../lib/cn'
import { getDepartmentColor } from '../../lib/colors'
import { Avatar } from '../ui/Avatar'

interface UnitRowProps {
	unit: Unit
	categories: Category[]
	employees: EmployeeOption[]
	index: number
	onChanged: () => void
	onDeleted: () => void
	onError: (message: string) => void
}

export function UnitRow({
	unit,
	categories,
	employees,
	index,
	onChanged,
	onDeleted,
	onError
}: UnitRowProps) {
	const [editing, setEditing] = useState(false)
	const [busy, setBusy] = useState(false)
	const [form, setForm] = useState({
		name: unit.name,
		categoryId: unit.categoryId ? String(unit.categoryId) : '',
		inventoryNumber: unit.inventoryNumber ?? '',
		comment: unit.comment ?? '',
		employeeId: unit.issuedTo ? String(unit.issuedTo) : '',
		isBroken: unit.isBroken,
		isWrittenOff: unit.isWrittenOff,
		isLost: unit.isLost
	})

	const isIssued = unit.issuedTo !== null
	const inactive = unit.isWrittenOff || unit.isLost

	const categoryColor = getDepartmentColor(unit.categoryId ?? 0)
	const holder = employees.find(e => e.id === unit.issuedTo)
	const holderColor = holder ? getDepartmentColor(holder.departmentId ?? 0) : null

	const statusPills: { label: string; cls: string }[] = []
	if (unit.isWrittenOff) statusPills.push({ label: 'Списан', cls: 'status-off' })
	if (unit.isLost) statusPills.push({ label: 'Потерян', cls: 'status-lost' })
	if (unit.isBroken) statusPills.push({ label: 'Сломан', cls: 'status-broken' })
	if (isIssued) statusPills.push({ label: 'Выдан', cls: 'status-issued' })
	if (statusPills.length === 0) statusPills.push({ label: 'Свободен', cls: 'status-on' })

	const startEdit = () => {
		setForm({
			name: unit.name,
			categoryId: unit.categoryId ? String(unit.categoryId) : '',
			inventoryNumber: unit.inventoryNumber ?? '',
			comment: unit.comment ?? '',
			employeeId: unit.issuedTo ? String(unit.issuedTo) : '',
			isBroken: unit.isBroken,
			isWrittenOff: unit.isWrittenOff,
			isLost: unit.isLost
		})
		setEditing(true)
	}

	const save = async () => {
		if (busy) return
		if (!form.name.trim()) {
			onError('Наименование не может быть пустым')
			return
		}
		if (form.isWrittenOff && form.isLost) {
			onError('Нельзя одновременно пометить экземпляр списанным и потерянным')
			return
		}
		setBusy(true)
		try {
			await api.units.update(unit.id, {
				name: form.name.trim(),
				categoryId: form.categoryId ? +form.categoryId : null,
				inventoryNumber: form.inventoryNumber.trim() || null,
				comment: form.comment.trim() || null,
				employeeId: form.employeeId ? +form.employeeId : null,
				isBroken: form.isBroken,
				isWrittenOff: form.isWrittenOff,
				isLost: form.isLost
			})
			setEditing(false)
			onChanged()
		} catch (e) {
			onError((e as Error).message)
		} finally {
			setBusy(false)
		}
	}

	const move = async (action: UnitAction, employeeId?: number) => {
		if (busy) return
		if (action === 'issue' && !employeeId) {
			onError('Выберите сотрудника в поле «Закрепить за»')
			return
		}
		setBusy(true)
		try {
			await api.units.move(unit.id, {
				action,
				employeeId: action === 'issue' ? employeeId : null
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
		if (!confirm(`Удалить «${unit.name}»${unit.inventoryNumber ? ` (инв. № ${unit.inventoryNumber})` : ''}?`))
			return
		try {
			await api.units.remove(unit.id)
			onDeleted()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const statusOptions = [
		{ key: 'isBroken' as const, label: 'Сломано', active: 'bg-amber-50 border-amber-300 text-amber-700' },
		{ key: 'isWrittenOff' as const, label: 'Списано', active: 'bg-red-50 border-red-300 text-red-700' },
		{ key: 'isLost' as const, label: 'Потеряно', active: 'bg-orange-50 border-orange-300 text-orange-700' }
	]

	return (
		<>
			<motion.tr
				className={cn(
					'transition-colors',
					editing
						? 'bg-blue-50/50 ring-2 ring-inset ring-blue-400'
						: cn(
							'hover:bg-zinc-50/70',
							inactive && 'bg-zinc-50/40 text-zinc-400'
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
									inactive && 'line-through text-zinc-400'
								)}
							>
								{unit.name}
							</div>
							{unit.comment && (
								<div className="text-xs text-zinc-400 italic truncate max-w-56" title={unit.comment}>
									{unit.comment}
								</div>
							)}
						</div>
					</div>
				</td>
				<td className="px-4 py-3">
					{unit.Category ? (
						<span className="text-sm text-zinc-500">{unit.Category.name}</span>
					) : (
						<span className="text-zinc-300">—</span>
					)}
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
					{holder ? (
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
					) : (
						<span className="inline-flex items-center gap-1.5 text-zinc-400">
							<UserRound className="w-3.5 h-3.5" />
							Свободна
						</span>
					)}
				</td>
				<td className="px-4 py-3">
					<div className="flex flex-wrap gap-1.5">
						{statusPills.map(pill => (
							<span
								key={pill.label}
								className={cn(
									'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
									pill.cls
								)}
							>
								<span className="w-1.5 h-1.5 rounded-full bg-current" />
								{pill.label}
							</span>
						))}
					</div>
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
					<td colSpan={6} className="px-4 pb-4">
						<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 mb-3">
							<label className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">Наименование</span>
								<input
									className="input"
									value={form.name}
									onChange={e => setForm({ ...form, name: e.target.value })}
								/>
							</label>
							<label className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">Категория</span>
								<select
									className="input"
									value={form.categoryId}
									onChange={e => setForm({ ...form, categoryId: e.target.value })}
								>
									<option value="">— без категории</option>
									{categories.map(category => (
										<option key={category.id} value={category.id}>
											{category.name}
										</option>
									))}
								</select>
							</label>
							<label className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">
									Закрепить за
								</span>
								<select
									className="input"
									value={form.employeeId}
									onChange={e => setForm({ ...form, employeeId: e.target.value })}
								>
									<option value="">— свободна</option>
									{employees.map(employee => (
										<option key={employee.id} value={employee.id}>
											{employee.lastName} {employee.firstName} ({employee.departmentName})
										</option>
									))}
								</select>
							</label>
							<label className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">
									Инвентарный номер
								</span>
								<input
									className="input font-mono"
									value={form.inventoryNumber}
									onChange={e => setForm({ ...form, inventoryNumber: e.target.value })}
								/>
							</label>
							<label className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">Комментарий</span>
								<input
									className="input"
									value={form.comment}
									onChange={e => setForm({ ...form, comment: e.target.value })}
								/>
							</label>
							<div className="block">
								<span className="block text-xs font-medium text-zinc-500 mb-1">Состояние</span>
								<div className="flex gap-2">
									{statusOptions.map(({ key, label, active }) => (
										<button
											key={key}
											type="button"
											className={cn(
												'px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors',
												form[key]
													? active
													: 'bg-white border-zinc-200 text-zinc-500 hover:border-zinc-300'
											)}
											onClick={() => setForm({ ...form, [key]: !form[key] })}
										>
											{label}
										</button>
									))}
								</div>
							</div>
						</div>
						<div className="flex flex-wrap gap-2 text-xs">
							<button
								className="btn btn-ghost !py-1.5 text-emerald-700"
								disabled={busy || isIssued || inactive || !form.employeeId}
								title={
									isIssued
										? 'Единица уже закреплена — сначала верните'
										: 'Выберите сотрудника в поле «Закрепить за»'
								}
								onClick={() => move('issue', +form.employeeId)}
							>
								<ArrowRightCircle className="w-3.5 h-3.5" />
								Выдать
							</button>
							<button
								className="btn btn-ghost !py-1.5 text-blue-700"
								disabled={busy || !isIssued}
								onClick={() => move('return')}
							>
								<Undo2 className="w-3.5 h-3.5" />
								Вернуть
							</button>
							<button
								className="btn btn-ghost !py-1.5 text-amber-700"
								disabled={busy || unit.isBroken || inactive}
								onClick={() => move('break')}
							>
								<TriangleAlert className="w-3.5 h-3.5" />
								Сломался
							</button>
							<button
								className="btn btn-ghost !py-1.5 text-zinc-700"
								disabled={busy || !unit.isBroken}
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
