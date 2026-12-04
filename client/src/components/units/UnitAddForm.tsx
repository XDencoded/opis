import { useState } from 'react'
import { Plus } from 'lucide-react'

import { api } from '../../lib/api'
import type { Department, EmployeeOption, Item } from '../../types'

interface UnitAddFormProps {
	items: Item[]
	departments: Department[]
	employees: EmployeeOption[]
	onCreated: () => void
	onError: (message: string) => void
}

const emptyForm = { itemId: '', inventoryNumber: '', location: '', comment: '', employeeId: '' }

export function UnitAddForm({
	items,
	departments,
	employees,
	onCreated,
	onError
}: UnitAddFormProps) {
	const [form, setForm] = useState(emptyForm)
	const [busy, setBusy] = useState(false)

	const add = async () => {
		if (!form.itemId || busy) return
		setBusy(true)
		try {
			await api.units.create({
				itemId: +form.itemId,
				inventoryNumber: form.inventoryNumber.trim() || undefined,
				location: form.employeeId ? undefined : form.location.trim() || undefined,
				comment: form.comment.trim() || undefined,
				employeeId: form.employeeId ? +form.employeeId : undefined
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
			<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-3 items-end">
				<label className="block">
					<span className="block text-xs font-medium text-zinc-500 mb-1">Товар *</span>
					<select
						className="input"
						value={form.itemId}
						onChange={e => setForm({ ...form, itemId: e.target.value })}
					>
						<option value="">Выберите товар</option>
						{items.map(item => (
							<option key={item.id} value={item.id}>
								{item.name}
								{item.Category?.name ? ` — ${item.Category.name}` : ''}
							</option>
						))}
					</select>
				</label>
				<label className="block">
					<span className="block text-xs font-medium text-zinc-500 mb-1">
						Инвентарный номер
					</span>
					<input
						className="input"
						value={form.inventoryNumber}
						onChange={e => setForm({ ...form, inventoryNumber: e.target.value })}
					/>
				</label>
				<label className="block">
					<span className="block text-xs font-medium text-zinc-500 mb-1">
						Кабинет / место
					</span>
					<select
						className="input"
						value={departments.some(d => d.name === form.location) ? form.location : ''}
						onChange={e => setForm({ ...form, location: e.target.value })}
						disabled={!!form.employeeId}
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
						Сотрудник (выдать сразу)
					</span>
					<select
						className="input"
						value={form.employeeId}
						onChange={e => setForm({ ...form, employeeId: e.target.value })}
					>
						<option value="">—</option>
						{employees.map(employee => (
							<option key={employee.id} value={employee.id}>
								{employee.lastName} {employee.firstName}
								{employee.departmentName ? ` (${employee.departmentName})` : ''}
							</option>
						))}
					</select>
				</label>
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
