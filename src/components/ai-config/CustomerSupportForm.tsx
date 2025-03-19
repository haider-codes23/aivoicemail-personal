
import { Card } from "@/components/ui/card";
import { CustomerSupportFormContent } from "./support-form/CustomerSupportFormContent";
import { ValidationProvider } from "./support-form/ValidationContext";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { KeyValuePair, UserSettings } from "@/types/ai-config";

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
