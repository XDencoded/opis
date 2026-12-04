import { useState } from 'react'
import { Plus } from 'lucide-react'

import { api } from '../../lib/api'
import type { Category, EmployeeOption } from '../../types'
import { cn } from '../../lib/cn'

interface UnitAddFormProps {
	categories: Category[]
	employees: EmployeeOption[]
	onCreated: () => void
	onError: (message: string) => void
}

const emptyForm = {
	name: '',
	categoryId: '',
	inventoryNumber: '',
	comment: '',
	employeeId: '',
	isBroken: false,
	isWrittenOff: false,
	isLost: false
}

export function UnitAddForm({
	categories,
	employees,
	onCreated,
	onError
}: UnitAddFormProps) {
	const [form, setForm] = useState(emptyForm)
	const [busy, setBusy] = useState(false)

	const add = async () => {
		if (!form.name.trim() || busy) return
		setBusy(true)
		try {
			await api.units.create({
				name: form.name.trim(),
				categoryId: form.categoryId ? +form.categoryId : null,
				inventoryNumber: form.inventoryNumber.trim() || undefined,
				comment: form.comment.trim() || undefined,
				employeeId: form.employeeId ? +form.employeeId : null,
				isBroken: form.isBroken,
				isWrittenOff: form.isWrittenOff,
				isLost: form.isLost
			})
			setForm(emptyForm)
			onCreated()
		} catch (e) {
			onError((e as Error).message)
		} finally {
			setBusy(false)
		}
	}

	const statusOptions = [
		{ key: 'isBroken' as const, label: 'Сломано', active: 'bg-amber-50 border-amber-300 text-amber-700' },
		{ key: 'isWrittenOff' as const, label: 'Списано', active: 'bg-red-50 border-red-300 text-red-700' },
		{ key: 'isLost' as const, label: 'Потеряно', active: 'bg-orange-50 border-orange-300 text-orange-700' }
	]

	return (
		<div className="card p-4 mb-5 border-amber-200/70 bg-gradient-to-br from-amber-50/40 to-white">
			<div className="text-sm font-medium text-zinc-700 mb-3">
				Добавить единицу в учёт
			</div>
			<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 items-start">
				<label className="block">
					<span className="block text-xs font-medium text-zinc-500 mb-1">Наименование *</span>
					<input
						className="input"
						placeholder="например, Монитор Samsung (черный)"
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
						Сотрудник (закрепить сразу)
					</span>
					<select
						className="input"
						value={form.employeeId}
						onChange={e => setForm({ ...form, employeeId: e.target.value })}
					>
						<option value="">— свободна</option>
						{employees.map(employee => (
							<option key={employee.id} value={employee.id}>
								{employee.lastName} {employee.firstName}
								{employee.departmentName ? ` (${employee.departmentName})` : ''}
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
						placeholder="если не заполнен — прочерк"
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
			<div className="flex items-center gap-3 mt-3">
				<button className="btn btn-primary" disabled={!form.name.trim() || busy} onClick={add}>
					<Plus className="w-4 h-4" />
					{busy ? 'Добавляю…' : form.employeeId ? 'Добавить и закрепить' : 'Добавить'}
				</button>
				<span className="text-xs text-zinc-400">
					Статус «выдан/свободен» определяется тем, закреплена ли единица за сотрудником
				</span>
			</div>
		</div>
	)
}
