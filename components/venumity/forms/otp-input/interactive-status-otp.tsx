"use client";
import * as React from "react";
import { InputOtp, InputOtpCard, type InputOtpStatus } from "./index";

export default function InteractiveStatusOtp() {
  const [value, setValue] = React.useState("123456");
  const [status, setStatus] = React.useState<InputOtpStatus>("default");
  const [loading, setLoading] = React.useState(false);

  const triggerVerify = (nextValue: string) => {
    setLoading(true);
    setStatus("default");
    window.setTimeout(() => {
      setLoading(false);
      setStatus(nextValue === "123456" ? "success" : "error");
    }, 850);
  };

  return (
    <InputOtpCard
      title="Auto-submit verification"
      description="Automatically verifies on the final digit with error shake feedback."
      badge="Async"
      className="mx-auto w-full max-w-md"
      footer={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => triggerVerify(value)}
            className="rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary/80"
          >
            Verify
          </button>
          <button
            type="button"
            onClick={() => setStatus("error")}
            className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Trigger Error
          </button>
        </div>
      }
    >
      <InputOtp
        length={6}
        groups={[3, 3]}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          if (status !== "default") setStatus("default");
        }}
        autoSubmit
        onComplete={triggerVerify}
        loading={loading}
        loadingMessage="Checking code…"
        status={status}
        success="Code verified."
        error="Invalid code. Try 123456."
        label="Security PIN"
        hint="Try 123456 for success or anything else for error shake."
      />
    </InputOtpCard>
  );
}