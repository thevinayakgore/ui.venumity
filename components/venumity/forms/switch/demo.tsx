"use client";
import * as React from "react";
import { Switch } from "./index";

export default function SwitchShowcasePage() {
  const [dnd, setDnd] = React.useState(false);
  const [twoFactor, setTwoFactor] = React.useState(true);
  const [environment, setEnvironment] = React.useState(true);
  const [smoothScroll, setSmoothScroll] = React.useState(true);

  const activeCount = [smoothScroll, dnd, environment, twoFactor].filter(
    Boolean,
  ).length;

  return (
    <div className="bg-card border border-border rounded-xl shadow-lg max-w-2xl mx-auto overflow-hidden w-full">
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Quick preferences
          </h2>
          <p className="text-xs text-muted-foreground">
            Core switch behaviors and motion styles in one view.
          </p>
        </div>
        <span className="shrink-0 rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium tabular-nums text-secondary-foreground">
          {activeCount}/4 active
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-10 p-5 w-full h-full">
        <Switch
          shape="pill"
          variant="minimal"
          checked={smoothScroll}
          label="Smooth scrolling"
          onCheckedChange={setSmoothScroll}
          description="Ease anchor and list scroll transitions."
        />
        <Switch
          shape="pill"
          checked={dnd}
          variant="elevated"
          label="Do Not Disturb"
          onCheckedChange={setDnd}
          description="Mute non-urgent workspace pings."
        />
        <Switch
          variant="segmented"
          label="Environment"
          checked={environment}
          onCheckedChange={setEnvironment}
          description="Spring indicator slides between states."
        />
        <Switch
          variant="power"
          checked={twoFactor}
          label="Two-factor check"
          onCheckedChange={setTwoFactor}
          description="Blur and scale swap between power and check."
        />
      </div>
    </div>
  );
}