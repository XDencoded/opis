import { motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'

interface Stat {
	label: string
	value: number
	icon: LucideIcon
	accent: string
}

interface StatGridProps {
	stats: Stat[]
}

export function StatGrid({ stats }: StatGridProps) {
	return (
		<div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-5">
			{stats.map(({ label, value, icon: Icon, accent }, i) => (
				<motion.div
					key={label}
					className="card p-4"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.05 + i * 0.05, duration: 0.2 }}
				>
					<div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${accent}`}>
						<Icon className="w-4.5 h-4.5" />
					</div>
					<div className="text-2xl font-bold leading-none">{value}</div>
					<div className="text-sm text-zinc-500 mt-1">{label}</div>
				</motion.div>
			))}
		</div>
	)
}
