"use client";
import * as React from "react";
import { SliderCard, SliderRange } from "./index";

export default function RangeSlider() {
  const [priceRange, setPriceRange] = React.useState<[number, number]>([
    20, 80,
  ]);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <SliderRange
        label="Budget window"
        description="Min / Max"
        min={0}
        max={200}
        step={5}
        minDistance={15}
        value={priceRange}
        onValueChange={setPriceRange}
        formatValue={(v) => `$${v}`}
      />
    </SliderCard>
  );
}