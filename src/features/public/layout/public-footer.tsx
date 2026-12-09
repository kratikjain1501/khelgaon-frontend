import { Link } from '@tanstack/react-router';
import { Mail, MapPin, Phone } from 'lucide-react';
import { AppLogo } from '@/components/brand/app-logo';
import { PageInner } from '@/components/layout/page-container';
import { CONTACT_INFO, FOOTER_NAV } from '@/features/public/data/navigation';
import { usePublicSportsMeta } from '@/features/public/hooks/use-public-sports-meta';
import { uiConfig } from '@/styles/ui-config';

export function PublicFooter() {
  const { count, hasSports } = usePublicSportsMeta();

  const sportsLine = hasSports
    ? `${count} sport${count === 1 ? '' : 's'} disciplines`
    : 'multiple sports disciplines';

  return (
    <footer className="border-t border-neutral-800 bg-neutral-950 text-neutral-300">
      <PageInner
        width="wide"
        className={`grid gap-12 md:grid-cols-2 lg:grid-cols-[1.15fr_0.85fr_1fr] lg:gap-10 ${uiConfig.footer.main}`}
      >
        <div className="flex flex-col">
          <AppLogo
            size="sm"
            imageClassName="max-w-[9.5rem] brightness-110"
          />
          <h3 className="mt-6 text-base font-bold tracking-wide text-white uppercase">
            About Khelgaon
          </h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-400">
            Maharana Pratap Khel Gaon is a premier sports campus in Udaipur,
            Rajasthan — nurturing talent across {sportsLine} and hosting
            national & international-level events.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold tracking-wide text-white uppercase">
            Explore
          </h3>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5">
            {FOOTER_NAV.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-neutral-400 transition hover:text-brand-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-base font-bold tracking-wide text-white uppercase">
            Contact
          </h3>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-accent" />
              <span className="leading-relaxed">{CONTACT_INFO.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="size-4 shrink-0 text-brand-accent" />
              <a
                href={`tel:${CONTACT_INFO.phone}`}
                className="font-semibold text-neutral-200 transition hover:text-brand-accent"
              >
                {CONTACT_INFO.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="size-4 shrink-0 text-brand-accent" />
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="break-all transition hover:text-brand-accent"
              >
                {CONTACT_INFO.email}
              </a>
            </li>
          </ul>
        </div>
      </PageInner>

      <div className="border-t border-neutral-800/80">
        <PageInner
          width="wide"
          className={`flex flex-col items-center justify-center gap-1 text-center text-xs text-neutral-500 sm:flex-row sm:gap-3 ${uiConfig.footer.bar}`}
        >
          <p>© Maharana Pratap KhelGaon Society (MPKG). All Rights Reserved.</p>
        </PageInner>
      </div>
    </footer>
  );
}