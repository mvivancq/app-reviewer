interface StarRatingProps {
  score: number
}

export function StarRating({ score }: StarRatingProps) {
  const clamped = Math.min(5, Math.max(1, Math.round(score)))

  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`${clamped} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const filled = index < clamped
        return (
          <span
            key={index}
            className={`text-lg leading-none ${filled ? 'text-amber-400' : 'text-slate-200'}`}
            aria-hidden
          >
            ★
          </span>
        )
      })}
      <span className="ml-1.5 text-sm font-medium text-slate-600">{score}/5</span>
    </div>
  )
}
