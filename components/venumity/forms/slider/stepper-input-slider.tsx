"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function StepperInputSlider() {
  const [count, setCount] = React.useState(40);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <Slider
        min={10}
        step={5}
        max={200}
        withControls
        value={count}
        label="Zoom scale"
        onValueChange={setCount}
        formatValue={(v) => `${v}%`}
        description="Use -, +, or type a number"
      />
    </SliderCard>
  );
}