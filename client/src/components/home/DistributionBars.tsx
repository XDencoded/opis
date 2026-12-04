import { motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'

import { getDepartmentColor } from '../../lib/colors'

interface Bar {
	id: number
	label: string
	count: number
	total: number
}

interface DistributionBarsProps {
	title: string
	icon: LucideIcon
	bars: Bar[]
	footer?: React.ReactNode
}

export function DistributionBars({ title, icon: Icon, bars, footer }: DistributionBarsProps) {
	return (
		<div className="card p-5">
			<div className="flex items-center gap-2 mb-4">
				<Icon className="w-4.5 h-4.5 text-zinc-400" />
				<h2 className="font-semibold">{title}</h2>
			</div>
			{bars.length === 0 ? (
				<p className="text-sm text-zinc-400 py-4 text-center">Пока нет данных</p>
			) : (
				<ul className="flex flex-col gap-3">
					{bars.map((bar, i) => {
						const color = getDepartmentColor(bar.id)
						const percent = bar.total > 0 ? (bar.count / bar.total) * 100 : 0
						return (
							<motion.li
								key={bar.id}
								className="flex items-center gap-3"
								initial={{ opacity: 0, x: -8 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: i * 0.04, duration: 0.2 }}
							>
								<span className={`w-2.5 h-2.5 rounded-full shrink-0 ${color.dot}`} />
								<span className="text-sm text-zinc-700 truncate flex-1 min-w-0">
									{bar.label}
								</span>
								<div className="w-32 h-2 rounded-full bg-zinc-100 overflow-hidden shrink-0">
									<motion.div
										className={`h-full rounded-full ${color.bar}`}
										initial={{ width: 0 }}
										animate={{ width: `${percent}%` }}
										transition={{ duration: 0.5, delay: 0.15 + i * 0.04 }}
									/>
								</div>
								<span className="text-sm font-semibold text-zinc-500 w-8 text-right shrink-0">
									{bar.count}
								</span>
							</motion.li>
						)
					})}
				</ul>
			)}
			{footer && <div className="mt-5 pt-4 border-t border-zinc-100">{footer}</div>}
		</div>
	)
}
