"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function SizesSlider() {
  const [sm, setSm] = React.useState(30);
  const [md, setMd] = React.useState(55);
  const [lg, setLg] = React.useState(80);

  return (
    <SliderCard className="mx-auto w-full max-w-md space-y-4">
      <Slider
        label="Small"
        size="sm"
        value={sm}
        onValueChange={setSm}
        showValue={false}
      />
      <Slider
        label="Medium"
        size="md"
        value={md}
        onValueChange={setMd}
        showValue={false}
      />
      <Slider
        label="Large"
        size="lg"
        value={lg}
        onValueChange={setLg}
        showValue={false}
      />
    </SliderCard>
  );
}