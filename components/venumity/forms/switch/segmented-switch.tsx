"use client";

import * as React from "react";
import { Switch } from "./index";

export default function SegmentedSwitchVariant() {
  const [checked, setChecked] = React.useState(true);

  return (
    <Switch
      checked={checked}
      variant="segmented"
      label="Environment"
      onCheckedChange={setChecked}
      description="Spring indicator slides between states."
    />
  );
}
