"use client";

import * as React from "react";
import { Switch, SwitchGroup } from "./index";

export default function SwitchGroupVariant() {
  const [mentions, setMentions] = React.useState(true);
  const [digests, setDigests] = React.useState(false);
  const [releases, setReleases] = React.useState(true);

  return (
    <SwitchGroup
      label="Notification channels"
      description="Grouped switches inside a single bordered surface."
      className="w-full max-w-md"
    >
      <Switch
        checked={mentions}
        onCheckedChange={setMentions}
        label="Direct mentions"
        description="Alert when someone tags you in a thread."
      />
      <Switch
        checked={digests}
        onCheckedChange={setDigests}
        label="Daily summary"
        description="Receive a morning recap of open tasks."
      />
      <Switch
        checked={releases}
        onCheckedChange={setReleases}
        label="Release updates"
        description="Notify when new component versions ship."
      />
    </SwitchGroup>
  );
}
