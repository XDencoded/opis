import { motion } from 'motion/react'
import { Crown, Trash2 } from 'lucide-react'

import { api } from '../../lib/api'
import type { EmployeeOption, Position } from '../../types'
import { cn } from '../../lib/cn'
import { getDepartmentColor } from '../../lib/colors'
import { Avatar } from '../ui/Avatar'

interface EmployeeRowProps {
	employee: EmployeeOption
	positions: Position[]
	index: number
	onChanged: (employee: EmployeeOption) => void
	onRemoved: (employee: EmployeeOption) => void
	onError: (message: string) => void
}

export function EmployeeRow({
	employee,
	positions,
	index,
	onChanged,
	onRemoved,
	onError
}: EmployeeRowProps) {
	const head = employee.isHead

	const changePosition = async (positionId: string) => {
		if (!positionId) return
		try {
			const updated = await api.employees.update(employee.id, {
				positionId: +positionId
			})
			onChanged({ ...employee, ...updated, departmentName: employee.departmentName })
		} catch (e) {
			onError((e as Error).message)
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
				'flex items-center gap-3 flex-wrap p-3 rounded-lg border bg-zinc-50/60',
				head
					? 'border-amber-300 bg-amber-50/40 shadow-[inset_3px_0_0_0_#fbbf24]'
					: 'border-zinc-100'
			)}
			initial={{ opacity: 0, y: 6 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: index * 0.03, duration: 0.18 }}
		>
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
				<button
					className={cn(
						'btn-icon !p-1.5 rounded-lg',
						head
							? 'text-amber-500 !bg-amber-50'
							: 'hover:!bg-amber-50 hover:!text-amber-500'
					)}
					title={head ? 'Снять метку руководителя' : 'Сделать руководителем'}
					onClick={toggleHead}
				>
					<Crown className="w-4 h-4" />
				</button>
				<select
					className="input"
					value={employee.positionId}
					onChange={e => changePosition(e.target.value)}
				>
					{positions.map(position => (
						<option key={position.id} value={position.id}>
							{position.name}
						</option>
					))}
				</select>
				<button
					className="btn-icon !p-1.5 rounded-lg hover:!bg-red-50 hover:!text-red-600"
					title="Удалить"
					onClick={remove}
				>
					<Trash2 className="w-4 h-4" />
				</button>
			</div>
		</motion.li>
	)
}
