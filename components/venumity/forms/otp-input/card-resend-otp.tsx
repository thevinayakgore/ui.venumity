"use client";
import * as React from "react";
import {
  InputOtp,
  InputOtpCard,
  InputOtpResend,
  InputOtpTimer,
} from "./index";

export default function CardResendOtp() {
  const [code, setCode] = React.useState("");
  const [cycle, setCycle] = React.useState(0);
  const [expired, setExpired] = React.useState(false);

  const handleResend = () => {
    setCode("");
    setExpired(false);
    setCycle((c) => c + 1);
  };

  return (
    <InputOtpCard
      title="Two-factor authentication"
      description="Enter the 6-digit code before the session timer runs out."
      badge="2FA"
      className="mx-auto w-full max-w-md"
      footer={
        <div className="space-y-3">
          <InputOtpTimer
            seconds={60}
            resetKey={cycle}
            onExpire={() => setExpired(true)}
          />
          <div className="flex items-center justify-between">
            <span>Didn&apos;t receive a code?</span>
            <InputOtpResend cooldownSeconds={15} onResend={handleResend} />
          </div>
        </div>
      }
    >
      <InputOtp
        length={6}
        groups={[3, 3]}
        value={code}
        onValueChange={setCode}
        disabled={expired}
        status={expired ? "error" : "default"}
        error="Passcode expired. Request a new code below."
        hint="Check your authenticator app or SMS."
      />
    </InputOtpCard>
  );
}