import { useState } from 'react'
import { Plus } from 'lucide-react'

import { api } from '../../lib/api'
import type { Position } from '../../types'

interface EmployeeFormProps {
	departmentId: number
	positions: Position[]
	onCreated: () => void
	onError: (message: string) => void
}

const emptyForm = { lastName: '', firstName: '', middleName: '', positionId: '' }

export function EmployeeForm({ departmentId, positions, onCreated, onError }: EmployeeFormProps) {
	const [form, setForm] = useState(emptyForm)

	const add = async () => {
		if (!form.firstName.trim() || !form.lastName.trim() || !form.positionId) return
		try {
			await api.employees.create({
				lastName: form.lastName.trim(),
				firstName: form.firstName.trim(),
				middleName: form.middleName.trim() || undefined,
				positionId: +form.positionId,
				departmentId
			})
			setForm(emptyForm)
			onCreated()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div className="border-t border-zinc-100 pt-4">
			<div className="text-sm font-medium text-zinc-600 mb-2">Новый сотрудник</div>
			<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2">
				<input
					className="input"
					value={form.lastName}
					placeholder="Фамилия *"
					onChange={e => setForm({ ...form, lastName: e.target.value })}
				/>
				<input
					className="input"
					value={form.firstName}
					placeholder="Имя *"
					onChange={e => setForm({ ...form, firstName: e.target.value })}
				/>
				<input
					className="input"
					value={form.middleName}
					placeholder="Отчество"
					onChange={e => setForm({ ...form, middleName: e.target.value })}
				/>
				<select
					className="input"
					value={form.positionId}
					onChange={e => setForm({ ...form, positionId: e.target.value })}
				>
					<option value="">Должность *</option>
					{positions.map(position => (
						<option key={position.id} value={position.id}>
							{position.name}
						</option>
					))}
				</select>
				<button
					className="btn btn-primary justify-center disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={
						!form.firstName.trim() || !form.lastName.trim() || !form.positionId
					}
					onClick={add}
				>
					<Plus className="w-4 h-4" />
					Добавить
				</button>
			</div>
		</div>
	)
}
