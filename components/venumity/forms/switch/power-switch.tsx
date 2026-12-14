"use client";

import * as React from "react";
import { Switch } from "./index";

export default function PowerSwitchVariant() {
  const [checked, setChecked] = React.useState(true);

  return (
    <Switch
      variant="power"
      checked={checked}
      onCheckedChange={setChecked}
      label="Two-factor check"
      description="Blur + scale swap between power and check."
    />
  );
}
