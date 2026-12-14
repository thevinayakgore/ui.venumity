"use client";
import * as React from "react";
import { InputOtp, InputOtpCard } from "./index";
import { ClipboardPaste, Check } from "lucide-react";

export default function PasteClipboardOtp() {
  const [code, setCode] = React.useState("");
  const [pasted, setPasted] = React.useState(false);

  const fillDemoCode = () => {
    setCode("739204");
    setPasted(true);
    window.setTimeout(() => setPasted(false), 1600);
  };

  return (
    <InputOtpCard
      title="One-click paste fill"
      description="Inline label action fills or clears all slots at once."
      className="mx-auto w-full max-w-md"
    >
      <InputOtp
        length={6}
        groups={[3, 3]}
        value={code}
        onValueChange={setCode}
        label="Email code"
        action={
          <button
            type="button"
            onClick={fillDemoCode}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:bg-secondary/80"
          >
            {pasted ? (
              <>
                <Check className="size-3 text-emerald-500" />
                Filled
              </>
            ) : (
              <>
                <ClipboardPaste className="size-3" />
                Paste sample
              </>
            )}
          </button>
        }
        hint="Click Paste sample or paste directly with Cmd/Ctrl+V."
      />
    </InputOtpCard>
  );
}