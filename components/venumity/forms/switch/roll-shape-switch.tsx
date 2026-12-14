"use client";
import * as React from "react";
import { Switch } from "./index";

export default function RollShapeSwitchVariant() {
  const [checked, setChecked] = React.useState(false);

  return (
    <Switch
      shape="roll"
      variant="elevated"
      checked={checked}
      onCheckedChange={setChecked}
      label="Continuous roll"
      description="Conic gradient and center dot show the 360° roll motion."
    />
  );
}