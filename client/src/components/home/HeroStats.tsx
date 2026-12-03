import { motion } from 'motion/react'
import { ArchiveX, Package } from 'lucide-react'

interface HeroStatsProps {
	total: number
	onBalance: number
	writtenOff: number
	writeOffPercent: number
}

export function HeroStats({ total, onBalance, writtenOff, writeOffPercent }: HeroStatsProps) {
	return (
		<motion.div
			className="card p-6 mb-5 overflow-hidden relative bg-gradient-to-br from-zinc-900 to-zinc-800 border-zinc-900"
			initial={{ opacity: 0, y: 10 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.25 }}
		>
			<div className="absolute -right-10 -top-10 w-56 h-56 rounded-full bg-white/5" />
			<div className="absolute -right-20 -bottom-24 w-72 h-72 rounded-full bg-white/5" />
			<div className="relative flex flex-wrap items-end gap-x-12 gap-y-6">
				<div>
					<div className="text-sm text-zinc-400 mb-1 flex items-center gap-1.5">
						<Package className="w-4 h-4" />
						Единиц оборудования
					</div>
					<div className="text-5xl font-bold text-white leading-none">{total}</div>
				</div>
				<div>
					<div className="text-sm text-zinc-400 mb-1">На балансе</div>
					<div className="text-3xl font-bold text-emerald-400 leading-none">{onBalance}</div>
				</div>
				<div>
					<div className="text-sm text-zinc-400 mb-1 flex items-center gap-1.5">
						<ArchiveX className="w-4 h-4" />
						Списано
					</div>
					<div className="text-3xl font-bold text-red-400 leading-none">{writtenOff}</div>
				</div>
				<div className="ml-auto text-right">
					<div className="text-sm text-zinc-400 mb-1">Процент списания</div>
					<div className="text-3xl font-bold text-white leading-none">{writeOffPercent}%</div>
					<div className="w-40 h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden">
						<motion.div
							className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-red-400"
							initial={{ width: 0 }}
							animate={{ width: `${writeOffPercent}%` }}
							transition={{ duration: 0.6, delay: 0.2 }}
						/>
					</div>
				</div>
			</div>
		</motion.div>
	)
}
