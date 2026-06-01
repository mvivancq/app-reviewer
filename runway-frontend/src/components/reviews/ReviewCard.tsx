import type { Review } from '../../types/review'
import { formatSubmittedAt } from '../../utils/format-date'
import { StarRating } from './StarRating'

interface ReviewCardProps {
  review: Review
}

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900">{review.author}</p>
          <time
            className="text-sm text-slate-500"
            dateTime={review.submittedAt}
          >
            {formatSubmittedAt(review.submittedAt)}
          </time>
        </div>
        <StarRating score={review.score} />
      </header>
      <p className="whitespace-pre-wrap leading-relaxed text-slate-700">
        {review.content}
      </p>
    </article>
  )
}
