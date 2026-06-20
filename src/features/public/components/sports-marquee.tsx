import { usePublicSportsMeta } from '@/features/public/hooks/use-public-sports-meta';

const FALLBACK_NAMES = [
  'Basketball',

  'Swimming',

  'Tennis',

  'Archery',

  'Volleyball',

  'Kabaddi',
];

export function SportsMarquee() {
  const { sportNamesForMarquee, isLoading } = usePublicSportsMeta();

  const items =
    sportNamesForMarquee.length > 0 ? sportNamesForMarquee : FALLBACK_NAMES;

  const track = [...items, ...items];

  return (
    <section className="ui-marquee-band">
      <div className="overflow-hidden">
        {isLoading && sportNamesForMarquee.length === 0 ? (
          <p className="text-center text-sm font-semibold tracking-wide uppercase opacity-80">
            Loading sports...
          </p>
        ) : (
          <div className="home-marquee-track flex w-max gap-8 px-4">
            {track.map((name, index) => (
              <span
                key={`${name}-${index}`}
                className="flex shrink-0 items-center gap-3 text-sm font-semibold tracking-wide uppercase"
              >
                <span className="bg-brand-accent size-1.5 rounded-full" />

                {name}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
