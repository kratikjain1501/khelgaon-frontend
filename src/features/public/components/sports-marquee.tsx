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
    <section
      className="ui-marquee-band relative overflow-hidden"
      aria-label="Sports offered at MPKG"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-12deg, transparent, transparent 8px, rgba(255,255,255,0.06) 8px, rgba(255,255,255,0.06) 9px)',
        }}
      />
      <div className="relative overflow-hidden">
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
