import CardResendOtp from "./card-resend-otp";
import InteractiveStatusOtp from "./interactive-status-otp";
import PerSlotValidationOtp from "./per-slot-validation-otp";

export default function InputOtpDemo() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 md:p-10 max-w-max">
      <PerSlotValidationOtp />
      <InteractiveStatusOtp />
      <CardResendOtp />
    </div>
  );
}
