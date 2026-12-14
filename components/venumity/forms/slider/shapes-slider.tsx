"use client";
import * as React from "react";
import { Slider, SliderCard } from "./index";

export default function ShapesSlider() {
  const [circleVal, setCircleVal] = React.useState(30);
  const [squareVal, setSquareVal] = React.useState(48);
  const [pillVal, setPillVal] = React.useState(66);
  const [barVal, setBarVal] = React.useState(78);

  return (
    <SliderCard className="mx-auto w-full max-w-md space-y-4">
      <Slider
        label="Circle"
        value={circleVal}
        showValue={false}
        thumbShape="circle"
        onValueChange={setCircleVal}
      />
      <Slider
        label="Square"
        value={squareVal}
        showValue={false}
        thumbShape="square"
        onValueChange={setSquareVal}
      />
      <Slider
        label="Pill"
        value={pillVal}
        thumbShape="pill"
        showValue={false}
        onValueChange={setPillVal}
      />
      <Slider
        label="Bar"
        value={barVal}
        thumbShape="bar"
        showValue={false}
        onValueChange={setBarVal}
      />
    </SliderCard>
  );
}