"use client";
import * as React from "react";
import { InputOtp, InputOtpCard } from "./index";

export default function NoShellOtp() {
  const [pin, setPin] = React.useState("9182");

  return (
    <InputOtpCard
      title="Minimal flat slots"
      description="Renders bare slot inputs without the outer double-ring shell."
      className="mx-auto w-full max-w-md"
    >
      <InputOtp
        length={4}
        noShell
        inputSize="lg"
        value={pin}
        onValueChange={setPin}
        label="Quick unlock PIN"
        hint="Clean single-border geometry for compact modals."
      />
    </InputOtpCard>
  );
}