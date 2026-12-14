"use client";
import * as React from "react";
import { SwitchCard, SwitchSettingsGroup } from "./index";

export default function SwitchCardsGroupVariant() {
  const [compactMode, setCompactMode] = React.useState(false);
  const [autoSave, setAutoSave] = React.useState(true);

  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
      <SwitchSettingsGroup
        title="Interface"
        description="Adjust layout density."
      >
        <SwitchCard
          switchSize="sm"
          trailingOn="On"
          trailingOff="Off"
          checked={compactMode}
          onCheckedChange={setCompactMode}
          label="Compact spacing"
          description="Tighter spacing in panels."
        />
      </SwitchSettingsGroup>

      <SwitchSettingsGroup
        title="Editor"
        description="Control draft persistence."
      >
        <SwitchCard
          switchSize="sm"
          trailingOn="On"
          trailingOff="Off"
          checked={autoSave}
          onCheckedChange={setAutoSave}
          label="Autosave changes"
          description="Save edits automatically."
        />
      </SwitchSettingsGroup>
    </div>
  );
}
