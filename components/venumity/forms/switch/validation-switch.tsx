"use client";

import * as React from "react";
import { Switch } from "./index";

export default function ValidationSwitchVariant() {
  const [checked, setChecked] = React.useState(false);

  return (
    <Switch
      variant="elevated"
      checked={checked}
      onCheckedChange={setChecked}
      label="Require two-person approval"
      description="Must remain enabled for production deployments."
      error={!checked ? "Enabling this policy is required before saving." : undefined}
    />
  );
}
