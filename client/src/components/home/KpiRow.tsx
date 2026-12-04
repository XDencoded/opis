import { motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'

interface Kpi {
	label: string
	value: string
	hint: string
	icon: LucideIcon
	accent: string
	barCls?: string
	bar?: number
}

interface KpiRowProps {
	kpis: Kpi[]
}

export function KpiRow({ kpis }: KpiRowProps) {
	return (
		<div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-5">
			{kpis.map(({ label, value, hint, icon: Icon, accent, barCls, bar }, i) => (
				<motion.div
					key={label}
					className="card p-4"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.05 + i * 0.04, duration: 0.2 }}
				>
					<div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 ${accent}`}>
						<Icon className="w-4 h-4" />
					</div>
					<div className="text-xl font-bold leading-none">{value}</div>
					<div className="text-xs text-zinc-500 mt-1 truncate">{label}</div>
					{bar !== undefined && (
						<div className="h-1.5 rounded-full bg-zinc-100 mt-2.5 overflow-hidden">
							<motion.div
								className={`h-full rounded-full ${barCls ?? 'bg-zinc-400'}`}
								initial={{ width: 0 }}
								animate={{ width: `${Math.min(100, bar)}%` }}
								transition={{ duration: 0.5, delay: 0.2 + i * 0.04 }}
							/>
						</div>
					)}
					<div className="text-[11px] text-zinc-400 mt-1.5 truncate">{hint}</div>
				</motion.div>
			))}
		</div>
	)
}

export type { Kpi }
