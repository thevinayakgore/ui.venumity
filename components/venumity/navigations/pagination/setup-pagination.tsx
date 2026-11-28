"use client";
import { useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationNext,
  PaginationCounter,
  PaginationPrevious,
  PaginationStepRail,
  PaginationProgressBar,
  PaginationSubmitButton,
} from "./index";

const ONBOARDING_STEPS = [
  {
    title: "Workspace",
    description: "Name your workspace and choose a default region.",
    fieldLabel: "Workspace Slug",
    defaultValue: "venumity-core",
  },
  {
    title: "Domain",
    description: "Attach a primary subdomain or keep the preview URL.",
    fieldLabel: "Subdomain",
    defaultValue: "ui.venumity.com",
  },
  {
    title: "Billing",
    description: "Select seat allocation and invoicing cadence.",
    fieldLabel: "Plan Tier",
    defaultValue: "Team — 10 seats",
  },
  {
    title: "Review",
    description: "Verify settings before provisioning your workspace.",
    fieldLabel: "Deployment Status",
    defaultValue: "Ready to provision",
  },
];

export default function SetupWizardPagination() {
  const [step, setStep] = useState(2);
  const [submitted, setSubmitted] = useState(false);

  const railSteps = ONBOARDING_STEPS.map((s, idx) => ({
    step: idx + 1,
    title: s.title,
    completed: step > idx + 1 || submitted,
  }));
  const activeStep = ONBOARDING_STEPS[step - 1] ?? ONBOARDING_STEPS[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-xl w-full">
      <div className="space-y-2.5 p-5 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <div>
          <p className="text-sm md:text-base font-semibold text-foreground">
            {activeStep.title}
          </p>
          <p className="text-muted-foreground">{activeStep.description}</p>
        </div>
        <div className="flex flex-col gap-1 pt-3">
          <label className="text-xs font-medium text-muted-foreground">
            {activeStep.fieldLabel}
          </label>
          <input
            key={step}
            type="text"
            defaultValue={activeStep.defaultValue}
            className="h-10 rounded-md border bg-muted shadow-md px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <Pagination
        page={step}
        totalPages={ONBOARDING_STEPS.length}
        maxNum={ONBOARDING_STEPS.length}
        onPageChange={(nextStep) => {
          setSubmitted(false);
          setStep(nextStep);
        }}
      >
        <PaginationStepRail steps={railSteps} />
        <PaginationProgressBar />

        <PaginationBar className="justify-between">
          <PaginationPrevious>Back</PaginationPrevious>
          <PaginationCounter label="Step" />
          {step < ONBOARDING_STEPS.length ? (
            <PaginationNext>Continue</PaginationNext>
          ) : (
            <PaginationSubmitButton
              onClick={() => setSubmitted(true)}
              completeLabel={submitted ? "Saved" : "Complete Setup"}
            />
          )}
        </PaginationBar>
      </Pagination>
    </div>
  );
}
