"use client";
import * as React from "react";
import { InputOtp, InputOtpGroup } from "./index";
import { ShieldCheck, Smartphone } from "lucide-react";

export default function GroupOtp() {
  const [smsCode, setSmsCode] = React.useState("5519");
  const [backupCode, setBackupCode] = React.useState("9A2B");

  return (
    <InputOtpGroup
      label="Multi-factor step-up"
      description="Staggered entrance across grouped verification channels."
      className="mx-auto w-full max-w-md"
      motionConfig={{ stagger: 0.06, duration: 0.25, blur: true }}
    >
      <div className="flex items-start gap-3.5">
        <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-secondary/70 text-foreground">
          <Smartphone className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <InputOtp
            length={4}
            inputSize="sm"
            value={smsCode}
            onValueChange={setSmsCode}
            label="SMS passcode"
            hint="4-digit code sent to •••• 4821"
          />
        </div>
      </div>

      <div className="flex items-start gap-3.5">
        <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-secondary/70 text-foreground">
          <ShieldCheck className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <InputOtp
            length={4}
            mode="alphanumeric"
            masked
            inputSize="sm"
            value={backupCode}
            onValueChange={setBackupCode}
            label="Hardware backup token"
            hint="4-character alphanumeric recovery key"
          />
        </div>
      </div>
    </InputOtpGroup>
  );
}