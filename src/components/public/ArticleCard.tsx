import { Calendar, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Article } from '../../types/content';
import { formatDateId } from '../../utils/format';
import { OptimizedImage } from '../common/OptimizedImage';

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white transition-colors hover:border-[var(--alc-teal)]">
      {article.thumbnailUrl && (
        <Link to={`/artikel/${article.slug}`} className="block aspect-[4/3] overflow-hidden bg-[var(--alc-warm)]">
          <OptimizedImage
            src={article.thumbnailUrl}
            alt={article.title}
            width={800}
            height={600}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold uppercase tracking-wider text-[var(--alc-teal)]">
            {article.category}
          </span>
          {article.publishedAt && (
            <span className="inline-flex items-center gap-1 text-[var(--alc-ink-subtle)]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDateId(article.publishedAt)}
            </span>
          )}
        </div>

        <h3 className="mt-2.5 font-heading text-lg font-bold leading-snug text-[var(--alc-navy)]">
          <Link to={`/artikel/${article.slug}`} className="hover:text-[var(--alc-teal)]">
            {article.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--alc-ink-muted)]">
          {article.excerpt}
        </p>

        <div className="mt-4 pt-3 border-t border-[var(--alc-border)]">
          <Link
            to={`/artikel/${article.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--alc-navy)] hover:text-[var(--alc-teal)]"
          >
            <span>Baca Selengkapnya</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
