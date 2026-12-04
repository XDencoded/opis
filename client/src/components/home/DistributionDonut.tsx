import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { PieChart as PieIcon } from 'lucide-react'

import { cn } from '../../lib/cn'

export interface Slice {
	name: string
	value: number
	color: string
}

interface DistributionDonutProps {
	statusSlices: Slice[]
	categorySlices: Slice[]
	departmentSlices: Slice[]
	total: number
}

type Mode = 'status' | 'category' | 'department'

const MODES: { id: Mode; label: string }[] = [
	{ id: 'status', label: 'Статусы' },
	{ id: 'category', label: 'Категории' },
	{ id: 'department', label: 'Отделы' }
]

export function DistributionDonut({
	statusSlices,
	categorySlices,
	departmentSlices,
	total
}: DistributionDonutProps) {
	const [mode, setMode] = useState<Mode>('status')

	const data =
		mode === 'status' ? statusSlices : mode === 'category' ? categorySlices : departmentSlices

	return (
		<div className="card p-5">
			<div className="flex items-center gap-2 mb-4 flex-wrap">
				<PieIcon className="w-4.5 h-4.5 text-zinc-400" />
				<h2 className="font-semibold">Распределение техники</h2>
				<div className="ml-auto flex gap-1 bg-zinc-100 rounded-lg p-0.5">
					{MODES.map(({ id, label }) => (
						<button
							key={id}
							className={cn(
								'px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
								mode === id
									? 'bg-white text-zinc-800 shadow-sm'
									: 'text-zinc-500 hover:text-zinc-700'
							)}
							onClick={() => setMode(id)}
						>
							{label}
						</button>
					))}
				</div>
			</div>
			{data.length === 0 || total === 0 ? (
				<p className="text-sm text-zinc-400 py-16 text-center">Нет данных</p>
			) : (
				<>
					<div className="relative h-56">
						<ResponsiveContainer width="100%" height="100%">
							<PieChart>
								<Pie
									data={data}
									dataKey="value"
									nameKey="name"
									innerRadius="62%"
									outerRadius="92%"
									paddingAngle={2}
									strokeWidth={0}
								>
									{data.map(slice => (
										<Cell key={slice.name} fill={slice.color} />
									))}
								</Pie>
								<Tooltip
									formatter={value => [
										`${Number(value)} шт (${Math.round((Number(value) / total) * 100)}%)`,
										''
									]}
									contentStyle={{
										borderRadius: 12,
										border: '1px solid #e4e4e7',
										fontSize: 12,
										boxShadow: '0 8px 24px rgba(0,0,0,0.08)'
									}}
								/>
							</PieChart>
						</ResponsiveContainer>
						<div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
							<div className="text-3xl font-bold leading-none">{total}</div>
							<div className="text-xs text-zinc-400 mt-1">единиц</div>
						</div>
					</div>
					<ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-4">
						{data.map(slice => (
							<li key={slice.name} className="flex items-center gap-2 min-w-0">
								<span
									className="w-2.5 h-2.5 rounded-full shrink-0"
									style={{ backgroundColor: slice.color }}
								/>
								<span className="text-xs text-zinc-600 truncate flex-1 min-w-0">{slice.name}</span>
								<span className="text-xs font-semibold text-zinc-500 shrink-0">
									{slice.value}
								</span>
							</li>
						))}
					</ul>
				</>
			)}
		</div>
	)
}
