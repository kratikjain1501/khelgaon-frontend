import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  khelgaonTermsContent,
  type TermsLanguage,
} from '@/features/public/data/khelgaon-terms-and-conditions';

type TermsAndConditionsAcceptanceProps = {
  accepted: boolean;
  onAcceptedChange: (accepted: boolean) => void;
  idPrefix?: string;
};

export function TermsAndConditionsAcceptance({
  accepted,
  onAcceptedChange,
  idPrefix = 'terms',
}: TermsAndConditionsAcceptanceProps) {
  const [language, setLanguage] = useState<TermsLanguage>('hi');
  const title = khelgaonTermsContent.title[language];
  const points = khelgaonTermsContent.points[language];
  const declaration = khelgaonTermsContent.declaration[language];
  const acceptLabel = khelgaonTermsContent.acceptLabel[language];
  const checkboxId = `${idPrefix}-accept`;

  return (
    <section className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50/80 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-neutral-900">{title}</h3>
        <div className="flex gap-1 rounded-lg border border-input bg-white p-0.5">
          <LanguageToggle
            active={language === 'hi'}
            onClick={() => setLanguage('hi')}
          >
            हिंदी
          </LanguageToggle>
          <LanguageToggle
            active={language === 'en'}
            onClick={() => setLanguage('en')}
          >
            English
          </LanguageToggle>
        </div>
      </div>

      <div className="max-h-56 overflow-y-auto rounded-lg border border-neutral-200 bg-white p-4 text-sm leading-relaxed text-neutral-800">
        <ol className="list-decimal space-y-2 pl-5">
          {points.map((point, index) => (
            <li key={`${language}-${index}`}>{point}</li>
          ))}
        </ol>
        <p className="mt-4 border-t border-neutral-100 pt-3 font-medium">
          {declaration}
        </p>
      </div>

      <label
        htmlFor={checkboxId}
        className="flex cursor-pointer items-start gap-3 text-sm text-neutral-800"
      >
        <input
          id={checkboxId}
          type="checkbox"
          className="mt-1 size-4 shrink-0 rounded border-input accent-primary"
          checked={accepted}
          onChange={(event) => onAcceptedChange(event.target.checked)}
        />
        <span>{acceptLabel}</span>
      </label>
      {!accepted ? (
        <p className="text-muted-foreground text-xs">
          {language === 'hi'
            ? 'आगे बढ़ने के लिए नियम व शर्तें स्वीकार करना आवश्यक है।'
            : 'You must accept the terms and conditions to continue.'}
        </p>
      ) : null}
    </section>
  );
}

function LanguageToggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={active ? 'default' : 'ghost'}
      className="h-8 px-3"
      onClick={onClick}
    >
      {children}
    </Button>
  );
}