"use client";
import * as React from "react";
import { InputOtp, InputOtpCard } from "./index";

export default function StandardOtp() {
  const [code, setCode] = React.useState("482910");

  return (
    <InputOtpCard
      title="Verification code"
      description="Enter the 6-digit passcode sent to your email."
      className="mx-auto w-full max-w-md"
    >
      <InputOtp
        length={6}
        groups={[3, 3]}
        value={code}
        onValueChange={setCode}
        label="One-time passcode"
        hint="Supports paste from clipboard across all slots."
      />
    </InputOtpCard>
  );
}