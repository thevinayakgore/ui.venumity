"use client";
import * as React from "react";
import { Slider, SliderGroup } from "./index";
import { Contrast, SlidersHorizontal, Sun } from "lucide-react";

export default function GroupCardSlider() {
  const [brightness, setBrightness] = React.useState(78);
  const [contrast, setContrast] = React.useState(54);
  const [sharpness, setSharpness] = React.useState(35);

  const items = [
    {
      key: "brightness",
      icon: <Sun className="size-4.5" />,
      label: "Brightness",
      value: brightness,
      onValueChange: setBrightness,
      thumbShape: "circle" as const,
    },
    {
      key: "contrast",
      icon: <Contrast className="size-4.5" />,
      label: "Contrast",
      value: contrast,
      onValueChange: setContrast,
      thumbShape: "square" as const,
    },
    {
      key: "sharpness",
      icon: <SlidersHorizontal className="size-4.5" />,
      label: "Sharpness",
      value: sharpness,
      onValueChange: setSharpness,
      thumbShape: "pill" as const,
    },
  ];

  return (
    <SliderGroup
      label="Display calibration"
      className="mx-auto w-full max-w-md"
      description="Staggered blur + scale entrance."
      motionConfig={{ stagger: 0.06, duration: 0.25, blur: true }}
    >
      {items.map((item) => (
        <div key={item.key} className="flex items-start gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-border bg-secondary/70 text-foreground">
            {item.icon}
          </span>
          <div className="min-w-0 flex-1">
            <Slider
              label={item.label}
              value={item.value}
              thumbShape={item.thumbShape}
              formatValue={(v) => `${v}%`}
              onValueChange={item.onValueChange}
            />
          </div>
        </div>
      ))}
    </SliderGroup>
  );
}
