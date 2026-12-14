"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function StandardSlider() {
  const [volume, setVolume] = React.useState(68);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <Slider
        label="Master volume"
        description="0–100%"
        value={volume}
        onValueChange={setVolume}
        formatValue={(v) => `${v}%`}
      />
    </SliderCard>
  );
}