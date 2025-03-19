
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { UserSettings } from "@/types/ai-config";

export interface BookingSettingsFormProps {
  serviceDescription: string;
  requiredInfo: string;
  openingHours: string;
  userId: string;
  onUpdate: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
}

export interface FormValues {
  serviceDescription: string;
  requiredInfo: string;
  openingHours: string;
}

export interface FormErrors {
  serviceDescription?: string;
  requiredInfo?: string;
  openingHours?: string;
}
