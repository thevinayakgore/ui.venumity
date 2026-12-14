"use client";
import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { InputOtp, InputOtpCard } from "./index";

export default function AlphanumericMaskedOtp() {
  const [recoveryKey, setRecoveryKey] = React.useState("K9P4M2");
  const [reveal, setReveal] = React.useState(false);

  return (
    <InputOtpCard
      title="Masked recovery key"
      description="Alphanumeric input with a live mask/reveal toggle."
      badge="Backup"
      className="mx-auto w-full max-w-md"
    >
      <InputOtp
        length={6}
        groups={[2, 2, 2]}
        separator="-"
        mode="alphanumeric"
        masked={!reveal}
        value={recoveryKey}
        onValueChange={setRecoveryKey}
        label="Recovery token"
        action={
          <button
            type="button"
            onClick={() => setReveal((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {reveal ? (
              <>
                <EyeOff className="size-3" />
                Hide
              </>
            ) : (
              <>
                <Eye className="size-3" />
                Reveal
              </>
            )}
          </button>
        }
        hint="Letters automatically normalize to uppercase."
      />
    </InputOtpCard>
  );
}