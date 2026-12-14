"use client";
import * as React from "react";
import { InputOtp, InputOtpCard } from "./index";
import { Check, Copy, Lock, Pencil, RotateCcw } from "lucide-react";

export default function ReadonlyVerifiedOtp() {
  const [confirmedCode, setConfirmedCode] = React.useState("739410");
  const [code, setCode] = React.useState("739410");
  const [unlocked, setUnlocked] = React.useState(false);
  const [verifying, setVerifying] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [verifiedAt, setVerifiedAt] = React.useState("Verified 2m ago");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(confirmedCode);
    } catch {
      // Fallback for restricted clipboard contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleUnlock = () => {
    setUnlocked(true);
    setCode("");
  };

  const handleCancel = () => {
    setCode(confirmedCode);
    setUnlocked(false);
  };

  const handleReverify = (nextCode: string) => {
    setVerifying(true);
    window.setTimeout(() => {
      setVerifying(false);
      setConfirmedCode(nextCode);
      setCode(nextCode);
      setUnlocked(false);
      setVerifiedAt("Verified just now");
    }, 650);
  };

  return (
    <InputOtpCard
      title="Trusted device passcode"
      description="Locks after confirmation at full contrast, with re-verification on edit."
      badge={
        <span className="inline-flex items-center gap-1">
          <Lock className="size-3" />
          {verifying ? "Checking" : unlocked ? "Unlocked" : "Locked"}
        </span>
      }
      className="mx-auto w-full max-w-md"
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="tabular-nums">{verifiedAt} · Trusted 30d</span>
          {unlocked ? (
            <button
              type="button"
              onClick={handleCancel}
              disabled={verifying}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
            >
              <RotateCcw className="size-3" />
              Cancel
            </button>
          ) : (
            <button
              type="button"
              onClick={handleUnlock}
              className="inline-flex items-center gap-1 text-xs font-medium text-foreground underline underline-offset-4"
            >
              <Pencil className="size-3" />
              Change code
            </button>
          )}
        </div>
      }
    >
      <InputOtp
        length={6}
        groups={[3, 3]}
        value={code}
        onValueChange={setCode}
        readOnly={!unlocked}
        loading={verifying}
        loadingMessage="Re-verifying new passcode…"
        autoSubmit={unlocked}
        onComplete={handleReverify}
        status={unlocked ? "default" : "success"}
        success="Passcode confirmed and locked."
        label="Confirmed 2FA code"
        action={
          !unlocked ? (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {copied ? (
                <>
                  <Check className="size-3 text-emerald-500" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-3" />
                  Copy
                </>
              )}
            </button>
          ) : null
        }
        hint="Enter 6 new digits to auto-verify and re-lock."
      />
    </InputOtpCard>
  );
}
