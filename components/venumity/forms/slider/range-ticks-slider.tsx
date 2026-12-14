"use client";
import * as React from "react";
import { SliderCard, SliderRange } from "./index";

export default function RangeTicksSlider() {
  const [stepRange, setStepRange] = React.useState<[number, number]>([20, 80]);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <SliderRange
        min={0}
        max={100}
        step={10}
        showTicks
        inlineValue
        minDistance={20}
        value={stepRange}
        thumbShape="square"
        label="Stepped bounds"
        onValueChange={setStepRange}
        formatValue={(v) => `${v}`}
        description="Both ends step by 10"
      />
    </SliderCard>
  );
}
