import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { TrendingUp } from 'lucide-react'

interface ReceiptsTrendProps {
	data: { month: string; count: number }[]
}

export function ReceiptsTrend({ data }: ReceiptsTrendProps) {
	return (
		<div className="card p-5">
			<div className="flex items-center gap-2 mb-4">
				<TrendingUp className="w-4.5 h-4.5 text-zinc-400" />
				<h2 className="font-semibold">Поступления по месяцам</h2>
				<span className="text-xs text-zinc-400 ml-auto">последние 6 месяцев</span>
			</div>
			{data.length === 0 ? (
				<p className="text-sm text-zinc-400 py-12 text-center">Нет данных</p>
			) : (
				<div className="h-56">
					<ResponsiveContainer width="100%" height="100%">
						<AreaChart data={data} margin={{ left: -18, right: 8, top: 8 }}>
							<defs>
								<linearGradient id="receipts" x1="0" y1="0" x2="0" y2="1">
									<stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
									<stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
								</linearGradient>
							</defs>
							<CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
							<XAxis
								dataKey="month"
								tickLine={false}
								axisLine={false}
								tick={{ fontSize: 11, fill: '#71717a' }}
							/>
							<YAxis
								allowDecimals={false}
								tickLine={false}
								axisLine={false}
								tick={{ fontSize: 11, fill: '#a1a1aa' }}
							/>
							<Tooltip
								formatter={value => [`${Number(value)} шт`, 'Поставлено']}
								contentStyle={{
									borderRadius: 12,
									border: '1px solid #e4e4e7',
									fontSize: 12,
									boxShadow: '0 8px 24px rgba(0,0,0,0.08)'
								}}
							/>
							<Area
								type="monotone"
								dataKey="count"
								stroke="#3b82f6"
								strokeWidth={2}
								fill="url(#receipts)"
							/>
						</AreaChart>
					</ResponsiveContainer>
				</div>
			)}
		</div>
	)
}
