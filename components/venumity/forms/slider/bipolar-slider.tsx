"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function BipolarSlider() {
  const [pan, setPan] = React.useState(24);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <Slider
        max={50}
        step={2}
        min={-50}
        inlineValue
        value={pan}
        centerOrigin={0}
        thumbShape="bar"
        showValue="hover"
        label="Stereo balance"
        onValueChange={setPan}
        formatValue={(v) => (v === 0 ? "Center" : v > 0 ? `R +${v}` : `L ${v}`)}
        marks={[
          { value: -50, label: "L50" },
          { value: 0, label: "0" },
          { value: 50, label: "R50" },
        ]}
      />
    </SliderCard>
  );
}