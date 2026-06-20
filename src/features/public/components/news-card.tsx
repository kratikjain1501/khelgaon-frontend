import { Link } from '@tanstack/react-router';
import { ArrowRight, Calendar } from 'lucide-react';
import type { NewsItem } from '@/features/public/data/news';
import { uiConfig } from '@/styles/ui-config';

type NewsCardProps = {
  item: NewsItem;
};

export function NewsCard({ item }: NewsCardProps) {
  return (
    <article className={uiConfig.surfaces.cardHover + ' overflow-hidden p-0'}>
      <Link to="/press-note/$newsId" params={{ newsId: item.id }} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          <img
            src={item.image}
            alt={item.imageAlt}
            className="size-full object-cover transition duration-500 hover:scale-105"
            loading="lazy"
          />
          <span className="bg-primary/90 text-primary-foreground absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold">
            {item.category}
          </span>
        </div>

        <div className="p-5">
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
            <Calendar className="size-3.5" />
            {item.date}
          </div>

          <h2 className="text-foreground mt-2 line-clamp-2 text-lg font-bold leading-snug">
            {item.title}
          </h2>

          <p className="text-muted-foreground mt-2 line-clamp-3 text-sm leading-relaxed">
            {item.shortDescription}
          </p>

          <span className="text-primary mt-4 inline-flex items-center gap-1 text-sm font-semibold">
            Read full story
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </article>
  );
}
