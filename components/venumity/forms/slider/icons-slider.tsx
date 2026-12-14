"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";
import { Volume1, Volume2 } from "lucide-react";

export default function IconsSlider() {
  const [speaker, setSpeaker] = React.useState(62);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <Slider
        showBounds
        value={speaker}
        showValue="hover"
        label="Output level"
        onValueChange={setSpeaker}
        formatValue={(v) => `${v}%`}
        leading={<Volume1 className="size-4" />}
        trailing={<Volume2 className="size-4" />}
      />
    </SliderCard>
  );
}