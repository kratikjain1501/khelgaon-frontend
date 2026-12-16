import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, XCircle } from 'lucide-react';
import { KhelgaonIdCard } from '@/features/id-cards/components/khelgaon-id-card';
import { verifyIdCard, type IdCardRecord } from '@/lib/api/id-cards';
import { ApiError } from '@/lib/api/client';
import { Button } from '@/components/ui/button';

type IdCardVerifyPageProps = {
  userId: number;
  role: string;
};

function toPreviewCard(
  data: Awaited<ReturnType<typeof verifyIdCard>>,
  verifyUrl: string,
): IdCardRecord {
  return {
    cardKey: `${data.userId}:${data.roleName}`,
    userId: data.userId,
    roleName: data.roleName,
    cardTitle: data.cardTitle,
    roleLabel: data.roleLabel,
    holderName: data.holderName,
    fatherName: data.fatherName,
    aadharNo: data.aadharMasked,
    mobileNo: '',
    memberId: data.memberId,
    photoUrl: data.photoUrl,
    verifyUrl,
  };
}

export function IdCardVerifyPage({ userId, role }: IdCardVerifyPageProps) {
  const verifyQuery = useQuery({
    queryKey: ['verify-id-card', userId, role],
    queryFn: () => verifyIdCard(userId, role),
    retry: false,
  });

  const verifyUrl =
    typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="mx-auto max-w-lg space-y-6 py-4">
      <div className="text-center">
        <h1 className="text-xl font-bold text-neutral-900">ID Card Verification</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Official Khelgaon membership check
        </p>
      </div>

      {verifyQuery.isLoading ? (
        <p className="text-center text-sm text-neutral-600">Verifying…</p>
      ) : null}

      {verifyQuery.isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <XCircle className="mx-auto h-10 w-10 text-red-600" aria-hidden />
          <p className="mt-3 font-semibold text-red-900">Card not valid</p>
          <p className="mt-1 text-sm text-red-800">
            {verifyQuery.error instanceof ApiError
              ? verifyQuery.error.message
              : 'This QR link could not be verified.'}
          </p>
          <Button asChild className="mt-4" variant="outline">
            <Link to="/">Back to home</Link>
          </Button>
        </div>
      ) : null}

      {verifyQuery.data ? (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
            <p className="text-sm font-medium">
              Valid {verifyQuery.data.cardTitle}
            </p>
          </div>

          <div className="flex justify-center">
            <KhelgaonIdCard
              card={toPreviewCard(verifyQuery.data, verifyUrl)}
              aadharDisplay={verifyQuery.data.aadharMasked}
              mobileDisplay="On file with Khelgaon"
              compact
            />
          </div>

          <p className="text-center text-xs text-neutral-500">
            Member ID{' '}
            <span className="font-mono font-semibold">
              {verifyQuery.data.memberId}
            </span>
          </p>
        </div>
      ) : null}
    </div>
  );
}