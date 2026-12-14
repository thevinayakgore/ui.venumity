"use client";
import * as React from "react";
import { InputOtp, InputOtpCard } from "./index";

export default function PerSlotValidationOtp() {
  const expected = "482910";
  const [value, setValue] = React.useState("482010");

  return (
    <InputOtpCard
      title="Live slot validation"
      description="Each box evaluates immediately against the expected code."
      badge="Live Check"
      className="mx-auto w-full max-w-md"
      footer={
        <div className="flex items-center justify-between">
          <span>
            Target code: <strong className="font-mono text-foreground">{expected}</strong>
          </span>
          <button
            type="button"
            onClick={() => setValue("")}
            className="text-xs font-medium text-foreground underline underline-offset-4"
          >
            Clear
          </button>
        </div>
      }
    >
      <InputOtp
        length={6}
        groups={[3, 3]}
        value={value}
        onValueChange={setValue}
        expectedValue={expected}
        label="Security code"
        hint="Green slots match; red slots mismatch."
      />
    </InputOtpCard>
  );
}