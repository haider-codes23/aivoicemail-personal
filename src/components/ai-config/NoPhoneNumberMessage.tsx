
import { Link } from "react-router-dom";

export function NoPhoneNumberMessage() {
  return (
    <div className="px-2 mb-4">
      <p className="text-sm text-slate-600 mb-2">
        To use these settings, first{" "}
        <Link to="/dashboard/account" className="font-medium text-primary hover:underline">
          set up your Cheslin voicemail number
        </Link>
        .
      </p>
      <p className="text-sm text-slate-600">
        Below you can preview the configuration options that will be available once your number is set up.
      </p>
    </div>
  );
}
