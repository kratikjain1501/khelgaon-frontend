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
    <footer className="border-t border-border bg-neutral-900 text-neutral-300">
      <PageInner
        width="wide"
        className={`grid gap-10 lg:grid-cols-3 ${uiConfig.footer.main}`}
      >
        <div>
          <AppLogo size="sm" imageClassName="max-w-[11rem] brightness-110" />

          <h3 className="mb-3 mt-5 text-lg font-semibold text-white">
            About Khelgaon
          </h3>

          <p className="text-sm leading-relaxed text-neutral-400">
            Maharana Pratap Khel Gaon is a premier sports stadium in Udaipur,
            Rajasthan — committed to nurturing talent across {sportsLine} and
            hosting international-level competitions.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-white">Menu</h3>

          <ul className="space-y-2">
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
          <h3 className="mb-4 text-lg font-semibold text-white">Contact us</h3>

          <ul className="space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-accent" />

              <span>{CONTACT_INFO.address}</span>
            </li>

            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-brand-accent" />

              <span>
                {CONTACT_INFO.phone}, {CONTACT_INFO.phoneSecondary}
                <br />
                Member Secretary — {CONTACT_INFO.memberSecretary}
              </span>
            </li>

            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-brand-accent" />

              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="transition hover:text-brand-accent"
              >
                {CONTACT_INFO.email}
              </a>
            </li>
          </ul>
        </div>
      </PageInner>

      <div className="border-t border-neutral-800">
        <PageInner
          width="wide"
          className={`flex flex-col items-center justify-between gap-2 text-center text-xs text-neutral-500 sm:flex-row ${uiConfig.footer.bar}`}
        >
          <p>© Maharana Pratap KhelGaon Society (MPKG). All Rights Reserved.</p>

          <p>Designed &amp; Developed by : Shivraj Singh Jhala 7976340554</p>
        </PageInner>
      </div>
    </footer>
  );
}
