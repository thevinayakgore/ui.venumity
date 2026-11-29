"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Drawer,
  DrawerClose,
  DrawerTitle,
  DrawerInset,
  DrawerHeader,
  DrawerFooter,
  DrawerTrigger,
  DrawerContent,
  DrawerSection,
  DrawerScrollBody,
  DrawerActionGroup,
  DrawerDescription,
} from "./index";
import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from "@/components/ui/select";

export default function RightDrawerDemo() {
  const [endpointUrl, setEndpointUrl] = useState(
    "https://hooks.venumity.com/v2/releases",
  );
  const [region, setRegion] = useState("ap-south-1");
  const [signedPayload, setSignedPayload] = useState(true);
  const [statusMessage, setStatusMessage] = useState("Idle · Unmodified");

  return (
    <Drawer side="right">
      <DrawerTrigger asChild>
        <Button shimmer size="lg">
          Open Drawer
        </Button>
      </DrawerTrigger>

      <DrawerContent
        title="Endpoint Configuration"
        description="Update the target webhook URL and default execution region."
      >
        <DrawerHeader className="pb-2">
          <DrawerTitle className="sr-only">Endpoint Configuration</DrawerTitle>
          <DrawerDescription className="sr-only">
            Form controls inside right drawer
          </DrawerDescription>
        </DrawerHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setStatusMessage(
              `Saved · ${endpointUrl} (${region}, signed=${signedPayload})`,
            );
          }}
          className="flex flex-1 flex-col justify-between gap-4"
        >
          <DrawerScrollBody className="space-y-4 border-y pt-3 pb-5">
            <DrawerSection label="Target URL" blurIndex={0}>
              <Input
                type="url"
                required
                value={endpointUrl}
                onChange={(event) => setEndpointUrl(event.target.value)}
                placeholder="https://api.example.com/webhook"
                className="h-9 font-mono text-xs"
              />
            </DrawerSection>

            <DrawerSection label="Execution Region" blurIndex={1}>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger className="h-9 w-full font-mono text-xs">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ap-south-1">
                    ap-south-1 (Mumbai)
                  </SelectItem>
                  <SelectItem value="us-east-1">
                    us-east-1 (N. Virginia)
                  </SelectItem>
                  <SelectItem value="eu-central-1">
                    eu-central-1 (Frankfurt)
                  </SelectItem>
                </SelectContent>
              </Select>
            </DrawerSection>

            <DrawerSection label="Security Options" blurIndex={2}>
              <div className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <Checkbox
                    className="size-4.5 mt-1"
                    checked={signedPayload}
                    onCheckedChange={(val) => setSignedPayload(Boolean(val))}
                  />
                  <div>
                    <p className="font-medium">Sign JSON Payloads</p>
                    <p className="text-xs text-muted-foreground">
                      Attach SHA-256 signature header on every webhook post.
                    </p>
                  </div>
                </div>
                <Badge variant="outline">HMAC</Badge>
              </div>
            </DrawerSection>

            <DrawerInset
              blurIndex={3}
              className="space-y-1 text-muted-foreground"
            >
              <p className="font-semibold text-foreground">Current State</p>
              <p className="font-mono text-xs">{statusMessage}</p>
            </DrawerInset>
          </DrawerScrollBody>

          <DrawerFooter>
            <DrawerActionGroup className="w-full sm:w-auto">
              <DrawerClose asChild>
                <Button type="button" variant="outline">
                  Close
                </Button>
              </DrawerClose>
              <Button shimmer type="submit">
                Save Changes
              </Button>
            </DrawerActionGroup>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
