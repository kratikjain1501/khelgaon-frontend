import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiError } from '@/lib/api/client';
import { sendOtp, verifyOtp, type OtpPurpose } from '@/lib/api/otp';

interface OtpVerificationProps {
  mobileNo: string;
  purpose: OtpPurpose;
  disabled?: boolean;
  otpAlreadySent?: boolean;
  sentMessage?: string;
  onVerified: (verificationToken: string) => void;
  onReset?: () => void;
}

function mapOtpErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.message.toLowerCase().includes('invalid otp')) {
      return 'Incorrect OTP';
    }

    return error.message;
  }

  return 'Unable to verify OTP. Please try again.';
}

export function OtpVerification({
  mobileNo,
  purpose,
  disabled = false,
  otpAlreadySent = false,
  sentMessage = 'OTP sent to your mobile number',
  onVerified,
}: OtpVerificationProps) {
  const [otp, setOtp] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const [hasSentOtp, setHasSentOtp] = useState(otpAlreadySent);

  const isValidMobile = /^\d{10}$/.test(mobileNo.trim());

  useEffect(() => {
    setOtp('');
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsVerified(false);
    setHasSentOtp(otpAlreadySent);
  }, [mobileNo, purpose, otpAlreadySent]);

  useEffect(() => {
    if (!otpAlreadySent || !isValidMobile || isVerified) {
      return;
    }

    setSuccessMessage(sentMessage);
    setCooldownSeconds(30);
  }, [otpAlreadySent, isValidMobile, isVerified, sentMessage]);

  useEffect(() => {
    if (cooldownSeconds <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setCooldownSeconds((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const sendOtpMutation = useMutation({
    mutationFn: sendOtp,
    onSuccess: (response) => {
      setErrorMessage(null);
      setHasSentOtp(true);
      setSuccessMessage(
        sentMessage ||
          `OTP sent successfully. Use ${response.provider === 'fixed' ? '123456' : 'the SMS code'} to verify.`,
      );
      setCooldownSeconds(30);
    },
    onError: (error) => {
      setSuccessMessage(null);
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Unable to send OTP. Please try again.',
      );
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: verifyOtp,
    onSuccess: (response) => {
      setErrorMessage(null);
      setSuccessMessage('Mobile number verified successfully.');
      setIsVerified(true);
      onVerified(response.verificationToken);
    },
    onError: (error) => {
      setSuccessMessage(null);
      setErrorMessage(mapOtpErrorMessage(error));
    },
  });

  const handleSendOtp = () => {
    if (!isValidMobile || disabled || isVerified) {
      return;
    }

    sendOtpMutation.mutate({
      mobileNo: mobileNo.trim(),
      purpose,
    });
  };

  const handleVerifyOtp = () => {
    if (!isValidMobile || disabled || isVerified || !/^\d{4,8}$/.test(otp.trim())) {
      setErrorMessage('Enter the OTP from your SMS to continue.');
      return;
    }

    if (!hasSentOtp) {
      setErrorMessage('Please request an OTP before verifying.');
      return;
    }

    verifyOtpMutation.mutate({
      mobileNo: mobileNo.trim(),
      otp: otp.trim(),
      purpose,
    });
  };

  return (
    <div className="space-y-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
      <div>
        <h3 className="text-sm font-semibold text-neutral-900">Mobile OTP Verification</h3>
        <p className="mt-1 text-sm text-neutral-600">
          Enter the OTP sent to your mobile number to continue enrollment.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <div className="space-y-2">
          <Label htmlFor={`${purpose}-otp`}>OTP</Label>
          <Input
            id={`${purpose}-otp`}
            inputMode="numeric"
            maxLength={8}
            placeholder="123456"
            value={otp}
            disabled={disabled || !isValidMobile || isVerified || !hasSentOtp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
          />
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={
            disabled ||
            !isValidMobile ||
            isVerified ||
            sendOtpMutation.isPending ||
            cooldownSeconds > 0
          }
          onClick={handleSendOtp}
        >
          {sendOtpMutation.isPending
            ? 'Sending...'
            : cooldownSeconds > 0
              ? `Resend in ${cooldownSeconds}s`
              : hasSentOtp
                ? 'Resend OTP'
                : 'Send OTP'}
        </Button>

        <Button
          type="button"
          disabled={
            disabled ||
            !isValidMobile ||
            isVerified ||
            !hasSentOtp ||
            verifyOtpMutation.isPending
          }
          onClick={handleVerifyOtp}
         
        >
          {isVerified ? 'Verified' : verifyOtpMutation.isPending ? 'Verifying...' : 'Verify OTP'}
        </Button>
      </div>

      {!isValidMobile ? (
        <p className="text-sm text-neutral-600">
          Enter a valid 10-digit mobile number to receive OTP.
        </p>
      ) : null}

      {successMessage ? (
        <p className="alert-success-sm">
          {successMessage}
        </p>
      ) : null}

      {errorMessage ? (
        <p className="alert-error-sm">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
