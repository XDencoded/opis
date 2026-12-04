import { cn } from '../../lib/cn'

interface StatusPillProps {
	isOff: boolean
}

export function StatusPill({ isOff }: StatusPillProps) {
	return (
		<span
			className={cn(
				'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
				isOff ? 'status-off' : 'status-on'
			)}
		>
			<span
				className={cn('w-1.5 h-1.5 rounded-full', isOff ? 'bg-red-500' : 'bg-emerald-500')}
			/>
			{isOff ? 'Списан' : 'На балансе'}
		</span>
	)
}
