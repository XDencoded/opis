import { motion } from 'motion/react'
import { ArchiveX, PackageSearch, SearchX, UserRoundCheck, Wrench } from 'lucide-react'

interface HeroStatsProps {
	total: number
	issued: number
	free: number
	broken: number
	writtenOff: number
	lost: number
}

export function HeroStats({ total, issued, free, broken, writtenOff, lost }: HeroStatsProps) {
	const issuedPercent = total > 0 ? Math.round((issued / total) * 100) : 0
	const lostPercent = total > 0 ? Math.round(((writtenOff + lost) / total) * 100) : 0

	const tiles = [
		{
			label: 'Выдано сотрудникам',
			value: issued,
			cls: 'text-blue-400',
			icon: UserRoundCheck
		},
		{ label: 'Свободно', value: free, cls: 'text-emerald-400', icon: PackageSearch },
		{ label: 'Сломано', value: broken, cls: 'text-amber-400', icon: Wrench },
		{ label: 'Списано', value: writtenOff, cls: 'text-red-400', icon: ArchiveX },
		{ label: 'Потеряно', value: lost, cls: 'text-orange-400', icon: SearchX }
	]

	return (
		<motion.div
			className="card p-6 mb-5 overflow-hidden relative bg-gradient-to-br from-zinc-900 to-zinc-800 border-zinc-900"
			initial={{ opacity: 0, y: 10 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.25 }}
		>
			<div className="absolute -right-10 -top-10 w-56 h-56 rounded-full bg-white/5" />
			<div className="absolute -right-20 -bottom-24 w-72 h-72 rounded-full bg-white/5" />
			<div className="relative">
				<div className="flex flex-wrap items-end gap-x-12 gap-y-6">
					<div>
						<div className="text-sm text-zinc-400 mb-1 flex items-center gap-1.5">
							<PackageSearch className="w-4 h-4" />
							Единиц техники в учёте
						</div>
						<div className="text-5xl font-bold text-white leading-none">{total}</div>
					</div>
					<div>
						<div className="text-sm text-zinc-400 mb-1">Выдано сотрудникам</div>
						<div className="text-3xl font-bold text-blue-400 leading-none">{issuedPercent}%</div>
						<div className="w-40 h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden">
							<motion.div
								className="h-full rounded-full bg-gradient-to-r from-blue-400 to-emerald-400"
								initial={{ width: 0 }}
								animate={{ width: `${issuedPercent}%` }}
								transition={{ duration: 0.6, delay: 0.2 }}
							/>
						</div>
					</div>
					<div className="ml-auto text-right">
						<div className="text-sm text-zinc-400 mb-1">Убыль (списано + потеряно)</div>
						<div className="text-3xl font-bold text-red-400 leading-none">{lostPercent}%</div>
						<div className="w-40 h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden ml-auto">
							<motion.div
								className="h-full rounded-full bg-gradient-to-r from-amber-400 to-red-400"
								initial={{ width: 0 }}
								animate={{ width: `${lostPercent}%` }}
								transition={{ duration: 0.6, delay: 0.3 }}
							/>
						</div>
					</div>
				</div>
				<div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6 pt-5 border-t border-white/10">
					{tiles.map(({ label, value, cls, icon: Icon }, i) => (
						<motion.div
							key={label}
							className="flex items-center gap-3"
							initial={{ opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.15 + i * 0.05, duration: 0.2 }}
						>
							<div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
								<Icon className={`w-4.5 h-4.5 ${cls}`} />
							</div>
							<div className="min-w-0">
								<div className={`text-xl font-bold leading-none ${cls}`}>{value}</div>
								<div className="text-xs text-zinc-500 mt-1 truncate">{label}</div>
							</div>
						</motion.div>
					))}
				</div>
			</div>
		</motion.div>
	)
}
