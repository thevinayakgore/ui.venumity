"use client";
import * as React from "react";
import { Slash } from "lucide-react";
import { InputOtp, InputOtpCard } from "./index";

export default function CustomSeparatorOtp() {
  const [code, setCode] = React.useState("840291");

  return (
    <InputOtpCard
      title="Custom group separator"
      description="Uses a custom icon divider between digit groups."
      className="mx-auto w-full max-w-md"
      footer={
        <div className="flex items-center justify-between">
          <span>3 groups of 2 digits</span>
          <button
            type="button"
            onClick={() => setCode("")}
            className="text-xs font-medium text-foreground underline underline-offset-4"
          >
            Reset
          </button>
        </div>
      }
    >
      <InputOtp
        length={6}
        groups={[2, 2, 2]}
        separator={<Slash className="size-3.5 text-muted-foreground" />}
        value={code}
        onValueChange={setCode}
        label="Split access code"
        hint="Grouped into three pairs separated by a slash icon."
      />
    </InputOtpCard>
  );
}