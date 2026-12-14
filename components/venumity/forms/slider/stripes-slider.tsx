"use client";
import * as React from "react";
import { Slider, SliderCard, SliderRange } from "./index";

export default function StripesSlider() {
  const [progress, setProgress] = React.useState(72);
  const [range, setRange] = React.useState<[number, number]>([25, 75]);

  return (
    <SliderCard className="mx-auto w-full max-w-md space-y-5">
      <Slider
        striped
        animatedStripes
        value={progress}
        stripeDuration={0.6}
        label="Upload throttle"
        onValueChange={setProgress}
      />
      <SliderRange
        striped
        size="lg"
        value={range}
        animatedStripes
        label="Active window"
        onValueChange={setRange}
        formatValue={(v) => `${v}%`}
      />
    </SliderCard>
  );
}