
import { Card } from "@/components/ui/card";
import { CustomerSupportFormContent } from "./support-form/CustomerSupportFormContent";
import { ValidationProvider } from "./support-form/ValidationContext";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { KeyValuePair } from "./services/knowledgeBaseService";

interface UserSettings {
  cheslin_phone_number: string;
  is_paused: boolean;
  basic_capabilities_greeting: string;
  basic_capabilities_prompt: string;
  booking_service_description: string;
  booking_required_info: string;
  booking_opening_hours: string;
  booking_notification_phone: string;
  booking_notification_email: string;
  support_key_value_pairs: KeyValuePair[] | null;
  support_files_paths: string[] | null;
  knowledgebase_text: string | null;
  basic_knowledgebase_id: string | null;
}

interface CustomerSupportFormProps {
  keyValuePairs: KeyValuePair[] | null;
  filesPaths: string[] | null;
  userId: string;
  onUpdate: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
}

export function CustomerSupportForm({
  keyValuePairs: initialKeyValuePairs,
  filesPaths: initialFilesPaths,
  userId,
  onUpdate,
  disabled
}: CustomerSupportFormProps) {
  return (
    <Card className="mt-4">
      <ValidationProvider>
        <CustomerSupportFormContent
          initialKeyValuePairs={initialKeyValuePairs}
          initialFilesPaths={initialFilesPaths}
          userId={userId}
          onUpdate={onUpdate}
          disabled={disabled}
        />
      </ValidationProvider>
    </Card>
  );
}
