"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function StreamBufferSlider() {
  const [played, setPlayed] = React.useState(32);
  const [buffered, setBuffered] = React.useState(74);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setBuffered((prevBuf) => {
        const nextBuf =
          prevBuf >= 100
            ? Math.min(100, played + 18)
            : Math.min(100, prevBuf + 3);
        setPlayed((prevPlay) => {
          if (prevPlay >= nextBuf) return prevPlay;
          return Math.min(nextBuf, prevPlay + 2);
        });
        return nextBuf;
      });
    }, 650);

    return () => window.clearInterval(timer);
  }, [played]);

  return (
    <SliderCard className="mx-auto w-full max-w-md">
      <Slider
        min={0}
        max={100}
        value={played}
        label="Stream playback"
        bufferedValue={buffered}
        formatValue={(v) => `${v}%`}
        description={`Buffered ${buffered}%`}
        onValueChange={(next) => setPlayed(Math.min(next, buffered))}
      />
    </SliderCard>
  );
}
