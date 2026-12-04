import { Crown } from 'lucide-react'

import { cn } from '../../lib/cn'

interface AvatarProps {
	text: string
	className?: string
	isHead?: boolean
	title?: string
}

export function Avatar({ text, className, isHead, title }: AvatarProps) {
	return (
		<div className="relative shrink-0 w-fit" title={title}>
			<div
				className={cn(
					'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold',
					className,
					isHead &&
						'ring-2 ring-amber-400 ring-offset-2 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
				)}
			>
				{text}
			</div>
			{isHead && (
				<span
					className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gradient-to-br from-amber-300 to-yellow-500 ring-2 ring-white flex items-center justify-center shadow-sm"
					title={title}
				>
					<Crown className="w-3 h-3 text-white" />
				</span>
			)}
		</div>
	)
}
