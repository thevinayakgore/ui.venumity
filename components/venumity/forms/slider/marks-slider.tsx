"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function MarksSlider() {
  const [quality, setQuality] = React.useState(50);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <Slider
        min={0}
        max={100}
        step={25}
        showTicks
        inlineValue
        value={quality}
        showValue="hover"
        thumbShape="square"
        label="Export preset"
        onValueChange={setQuality}
        formatValue={(v) => `${v}%`}
        marks={[
          { value: 0, label: "Draft" },
          { value: 25, label: "720p" },
          { value: 50, label: "1080p" },
          { value: 75, label: "2K" },
          { value: 100, label: "4K" },
        ]}
      />
    </SliderCard>
  );
}