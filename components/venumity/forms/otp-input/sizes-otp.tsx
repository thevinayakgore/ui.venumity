"use client";
import * as React from "react";
import { InputOtp, InputOtpCard } from "./index";

export default function SizesOtp() {
  const [smCode, setSmCode] = React.useState("1234");
  const [mdCode, setMdCode] = React.useState("1234");
  const [lgCode, setLgCode] = React.useState("1234");

  return (
    <InputOtpCard
      title="Slot sizes"
      description="Side-by-side comparison of sm, md, and lg OTP slots."
      className="mx-auto w-full max-w-md"
    >
      <div className="space-y-4">
        <InputOtp
          length={4}
          inputSize="sm"
          value={smCode}
          onValueChange={setSmCode}
          label="Compact (sm)"
        />
        <InputOtp
          length={4}
          inputSize="md"
          value={mdCode}
          onValueChange={setMdCode}
          label="Default (md)"
        />
        <InputOtp
          length={4}
          inputSize="lg"
          value={lgCode}
          onValueChange={setLgCode}
          label="Large (lg)"
        />
      </div>
    </InputOtpCard>
  );
}