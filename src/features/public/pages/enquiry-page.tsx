import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageBanner } from '@/features/public/components/page-banner';
import { usePublicSportsMeta } from '@/features/public/hooks/use-public-sports-meta';
import { uiConfig } from '@/styles/ui-config';
import { cn } from '@/lib/utils';

const enquirySchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.email('Enter a valid email'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  game: z.string().min(1, 'Please select a game'),
  message: z.string().min(10, 'Please enter your enquiry message'),
});

type EnquiryFormValues = z.infer<typeof enquirySchema>;

export function EnquiryPage() {
  const { names, isLoading: sportsLoading } = usePublicSportsMeta();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      game: '',
      message: '',
    },
  });

  const onSubmit = handleSubmit(async () => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    reset();
  });

  return (
    <>
      <PageBanner
        title="Enquiry"
        subtitle="Select your game and submit your enquiry. Our team will get back to you shortly."
      />

      <PageContainer width="narrow">
        <form
          onSubmit={onSubmit}
          className={cn(uiConfig.surfaces.formCard, uiConfig.gap.form)}
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Full Name" error={errors.name?.message}>
              <Input id="name" placeholder="Your full name" {...register('name')} />
            </Field>
            <Field label="Phone" error={errors.phone?.message}>
              <Input
                id="phone"
                placeholder="10-digit mobile number"
                {...register('phone')}
              />
            </Field>
          </div>

          <Field label="Email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              {...register('email')}
            />
          </Field>

          <Field label="Select Your Game" error={errors.game?.message}>
            <select
              id="game"
              disabled={sportsLoading}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register('game')}
            >
              <option value="">
                {sportsLoading ? 'Loading sports...' : 'Select Your Game'}
              </option>
              {names.map((game) => (
                <option key={game} value={game}>
                  {game}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Message" error={errors.message?.message}>
            <textarea
              id="message"
              rows={5}
              placeholder="Tell us about your enquiry..."
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register('message')}
            />
          </Field>

          {isSubmitSuccessful ? (
            <p className="alert-success">
              Thank you! Your enquiry has been submitted. We will contact you
              soon.
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Enquiry'}
          </Button>
        </form>
      </PageContainer>
    </>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={label.toLowerCase().replace(/\s+/g, '-')}>{label}</Label>
      {children}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}
