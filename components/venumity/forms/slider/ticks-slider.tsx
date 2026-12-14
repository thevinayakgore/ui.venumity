"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function TicksSlider() {
  const [stepVal, setStepVal] = React.useState(40);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <Slider
        min={0}
        max={100}
        step={20}
        showTicks
        value={stepVal}
        thumbShape="square"
        description="Step 20"
        label="Snap intervals"
        onValueChange={setStepVal}
        formatValue={(v) => `${v}%`}
      />
    </SliderCard>
  );
}