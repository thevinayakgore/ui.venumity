"use client";
import * as React from "react";
import { Slider, SliderRange } from "./index";
import { Volume1, Volume2 } from "lucide-react";

export default function SliderDemo() {
  const [volume, setVolume] = React.useState(68);
  const [range, setRange] = React.useState<[number, number]>([20, 80]);
  const [pan, setPan] = React.useState(24);
  const [throttle, setThrottle] = React.useState(72);

  return (
    <div className="space-y-5 p-5 md:p-7 bg-card border shadow-lg rounded-xl md:rounded-3xl mx-auto max-w-xl w-full">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold tracking-tight text-foreground">
          Playback & Signal Controls
        </h3>
        <p className="text-xs text-muted-foreground">
          Standard, dual range, bipolar balance, and striped flow.
        </p>
      </div>

      <Slider
        inlineValue
        value={volume}
        showValue="hover"
        label="Master volume"
        onValueChange={setVolume}
        formatValue={(v) => `${v}%`}
        leading={<Volume1 className="size-4" />}
        trailing={<Volume2 className="size-4" />}
      />

      <SliderRange
        min={0}
        step={5}
        max={200}
        inlineValue
        value={range}
        minDistance={15}
        showValue="hover"
        label="Frequency range"
        onValueChange={setRange}
        formatValue={(v) => `${v} Hz`}
      />

      <Slider
        step={2}
        max={50}
        min={-50}
        value={pan}
        inlineValue
        thumbShape="bar"
        centerOrigin={0}
        showValue="hover"
        label="Stereo balance"
        onValueChange={setPan}
        formatValue={(v) => (v === 0 ? "Center" : v > 0 ? `R +${v}` : `L ${v}`)}
      />

      <Slider
        striped
        inlineValue
        animatedStripes
        value={throttle}
        showValue="hover"
        stripeDuration={0.6}
        label="Upload throttle"
        onValueChange={setThrottle}
        formatValue={(v) => `${v}%`}
      />
    </div>
  );
}
