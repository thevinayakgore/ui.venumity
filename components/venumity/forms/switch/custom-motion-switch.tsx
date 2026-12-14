"use client";

import * as React from "react";
import { Switch } from "./index";

export default function CustomMotionSwitchVariant() {
  const [checked, setChecked] = React.useState(true);

  return (
    <Switch
      variant="elevated"
      checked={checked}
      onCheckedChange={setChecked}
      motionConfig={{ duration: 0.32, blur: true }}
      label="Tuned motion curve"
      description="Configurable duration & blur per instance."
    />
  );
}
