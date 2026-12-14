"use client";

import * as React from "react";
import { Switch } from "./index";

export default function MinimalSwitchVariant() {
  const [checked, setChecked] = React.useState(true);

  return (
    <Switch
      variant="minimal"
      checked={checked}
      onCheckedChange={setChecked}
      label="Smooth scrolling"
      description="Ease anchor and list scroll transitions."
    />
  );
}
