import {
	Bar,
	BarChart,
	Cell,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis
} from 'recharts'
import type { LucideIcon } from 'lucide-react'

export interface RatingItem {
	name: string
	value: number
	color: string
}

interface RatingBarsProps {
	title: string
	icon: LucideIcon
	data: RatingItem[]
}

export function RatingBars({ title, icon: Icon, data }: RatingBarsProps) {
	return (
		<div className="card p-5">
			<div className="flex items-center gap-2 mb-4">
				<Icon className="w-4.5 h-4.5 text-zinc-400" />
				<h2 className="font-semibold">{title}</h2>
			</div>
			{data.length === 0 ? (
				<p className="text-sm text-zinc-400 py-12 text-center">Нет данных</p>
			) : (
				<div style={{ height: Math.max(180, data.length * 34) }}>
					<ResponsiveContainer width="100%" height="100%">
						<BarChart data={data} layout="vertical" margin={{ left: 8, right: 24 }}>
							<XAxis type="number" hide allowDecimals={false} />
							<YAxis
								type="category"
								dataKey="name"
								width={140}
								tickLine={false}
								axisLine={false}
								tick={{ fontSize: 11, fill: '#52525b' }}
							/>
							<Tooltip
								cursor={{ fill: 'rgba(0,0,0,0.03)' }}
								formatter={value => [`${Number(value)} шт`, 'Техники']}
								contentStyle={{
									borderRadius: 12,
									border: '1px solid #e4e4e7',
									fontSize: 12,
									boxShadow: '0 8px 24px rgba(0,0,0,0.08)'
								}}
							/>
							<Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={16}>
								{data.map(item => (
									<Cell key={item.name} fill={item.color} />
								))}
							</Bar>
						</BarChart>
					</ResponsiveContainer>
				</div>
			)}
		</div>
	)
}
