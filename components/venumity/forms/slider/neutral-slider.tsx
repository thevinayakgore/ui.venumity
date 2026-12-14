"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function NeutralSlider() {
  const [opacity, setOpacity] = React.useState(45);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <Slider
        size="sm"
        tone="neutral"
        value={opacity}
        label="Layer opacity"
        onValueChange={setOpacity}
        formatValue={(v) => `${v}%`}
      />
    </SliderCard>
  );
}