"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function HoverTipSlider() {
  const [gain, setGain] = React.useState(64);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <Slider
        min={0}
        max={100}
        value={gain}
        showValue="hover"
        label="Input gain"
        onValueChange={setGain}
        formatValue={(v) => `${v} dB`}
        description="Hover or focus to reveal"
      />
    </SliderCard>
  );
}