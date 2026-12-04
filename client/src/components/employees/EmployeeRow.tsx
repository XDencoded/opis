import { useState } from 'react'
import { motion } from 'motion/react'
import { Check, Crown, Pencil, Trash2, X } from 'lucide-react'

import { api } from '../../lib/api'
import type { Department, EmployeeOption, Position } from '../../types'
import { cn } from '../../lib/cn'
import { getDepartmentColor } from '../../lib/colors'
import { Avatar } from '../ui/Avatar'

interface EmployeeRowProps {
	employee: EmployeeOption
	positions: Position[]
	departments: Department[]
	index: number
	onChanged: (employee: EmployeeOption) => void
	onRemoved: (employee: EmployeeOption) => void
	onError: (message: string) => void
}

const emptyForm = {
	lastName: '',
	firstName: '',
	middleName: '',
	positionId: '',
	departmentId: '',
	isHead: false
}

export function EmployeeRow({
	employee,
	positions,
	departments,
	index,
	onChanged,
	onRemoved,
	onError
}: EmployeeRowProps) {
	const [editing, setEditing] = useState(false)
	const [busy, setBusy] = useState(false)
	const [form, setForm] = useState(emptyForm)

	const head = employee.isHead

	const startEdit = () => {
		setForm({
			lastName: employee.lastName,
			firstName: employee.firstName,
			middleName: employee.middleName ?? '',
			positionId: String(employee.positionId),
			departmentId: employee.departmentId ? String(employee.departmentId) : '',
			isHead: employee.isHead
		})
		setEditing(true)
	}

	const save = async () => {
		if (busy) return
		if (!form.lastName.trim() || !form.firstName.trim() || !form.positionId) {
			onError('Заполните фамилию, имя и должность')
			return
		}
		setBusy(true)
		try {
			const updated = await api.employees.update(employee.id, {
				lastName: form.lastName.trim(),
				firstName: form.firstName.trim(),
				middleName: form.middleName.trim() || null,
				positionId: +form.positionId,
				departmentId: form.departmentId ? +form.departmentId : null,
				isHead: form.isHead
			})
			onChanged({
				...employee,
				...updated,
				departmentName:
					departments.find(d => d.id === updated.departmentId)?.name ??
					employee.departmentName
			})
			setEditing(false)
		} catch (e) {
			onError((e as Error).message)
		} finally {
			setBusy(false)
		}
	}

	const toggleHead = async () => {
		try {
			const updated = await api.employees.update(employee.id, {
				isHead: !employee.isHead
			})
			onChanged({ ...employee, ...updated, departmentName: employee.departmentName })
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const remove = async () => {
		if (!confirm(`Удалить сотрудника ${employee.lastName} ${employee.firstName}?`)) return
		try {
			await api.employees.remove(employee.id)
			onRemoved(employee)
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<motion.li
			className={cn(
				'p-3 rounded-lg border bg-zinc-50/60',
				editing && 'bg-blue-50/50 ring-2 ring-inset ring-blue-400',
				!editing &&
					(head
						? 'border-amber-300 bg-amber-50/40 shadow-[inset_3px_0_0_0_#fbbf24]'
						: 'border-zinc-100')
			)}
			initial={{ opacity: 0, y: 6 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: index * 0.03, duration: 0.18 }}
		>
			<div className={cn('flex items-center gap-3 flex-wrap', editing && 'flex-col')}>
				<Avatar
					text={`${employee.lastName[0]}${employee.firstName[0]}`}
					className={getDepartmentColor(employee.departmentId ?? 0).avatar}
					isHead={head}
					title={head ? employee.Position?.name ?? 'Руководитель' : undefined}
				/>
				<div className="min-w-0">
					<span className={cn('font-medium block min-w-52', head && 'text-amber-900')}>
						{employee.lastName} {employee.firstName} {employee.middleName}
					</span>
					{head && (
						<span className="text-xs text-amber-600 font-medium">
							{employee.Position?.name ?? 'Руководитель'}
						</span>
					)}
				</div>
				<div className="ml-auto flex items-center gap-2">
					{editing ? (
						<>
							<button
								className="btn-icon !p-1.5 rounded-lg text-emerald-600 hover:!bg-emerald-50"
								title="Сохранить"
								disabled={busy}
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
						</>
					) : (
						<>
							<button
								className={cn(
									'btn-icon !p-1.5 rounded-lg',
									head
										? 'text-amber-500 !bg-amber-50'
										: 'hover:!bg-amber-50 hover:!text-amber-500'
								)}
								title={
									head ? 'Снять метку руководителя' : 'Сделать руководителем'
								}
								onClick={toggleHead}
							>
								<Crown className="w-4 h-4" />
							</button>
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
						</>
					)}
				</div>
			</div>
			{editing && (
				<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 mt-3">
					<label className="block">
						<span className="block text-xs font-medium text-zinc-500 mb-1">Фамилия *</span>
						<input
							className="input"
							value={form.lastName}
							onChange={e => setForm({ ...form, lastName: e.target.value })}
						/>
					</label>
					<label className="block">
						<span className="block text-xs font-medium text-zinc-500 mb-1">Имя *</span>
						<input
							className="input"
							value={form.firstName}
							onChange={e => setForm({ ...form, firstName: e.target.value })}
						/>
					</label>
					<label className="block">
						<span className="block text-xs font-medium text-zinc-500 mb-1">Отчество</span>
						<input
							className="input"
							value={form.middleName}
							onChange={e => setForm({ ...form, middleName: e.target.value })}
						/>
					</label>
					<label className="block">
						<span className="block text-xs font-medium text-zinc-500 mb-1">Должность *</span>
						<select
							className="input"
							value={form.positionId}
							onChange={e => setForm({ ...form, positionId: e.target.value })}
						>
							{positions.map(position => (
								<option key={position.id} value={position.id}>
									{position.name}
								</option>
							))}
						</select>
					</label>
					<label className="block">
						<span className="block text-xs font-medium text-zinc-500 mb-1">Отдел</span>
						<select
							className="input"
							value={form.departmentId}
							onChange={e => setForm({ ...form, departmentId: e.target.value })}
						>
							<option value="">Без отдела</option>
							{departments.map(department => (
								<option key={department.id} value={department.id}>
									{department.name}
								</option>
							))}
						</select>
					</label>
					<label className="flex items-center gap-2 text-sm">
						<input
							type="checkbox"
							className="accent-zinc-900"
							checked={form.isHead}
							onChange={e => setForm({ ...form, isHead: e.target.checked })}
						/>
						Руководитель
					</label>
				</div>
			)}
		</motion.li>
	)
}
