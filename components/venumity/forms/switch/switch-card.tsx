"use client";

import * as React from "react";
import { Bell } from "lucide-react";
import { SwitchCard } from "./index";

export default function SwitchCardVariant() {
  const [checked, setChecked] = React.useState(true);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-border bg-card">
      <SwitchCard
        leading={<Bell className="size-4" />}
        trailingOn="Active"
        trailingOff="Paused"
        checked={checked}
        onCheckedChange={setChecked}
        label="Deployment notifications"
        description="Send instant alerts when builds succeed or fail."
      />
    </div>
  );
}
