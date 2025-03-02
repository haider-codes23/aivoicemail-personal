
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "lucide-react";

export function WebhookDisplay() {
  const { data: webhookUrl } = useQuery({
    queryKey: ['webhookUrl'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('secrets')
        .select('value')
        .eq('name', 'WEBHOOK_URL')
        .single();

      if (error) throw error;
      return data?.value;
    }
  });

  return (
    <div className="mb-8 p-4 bg-white rounded-lg shadow">
      <div className="flex items-center gap-2 mb-2">
        <Link className="h-5 w-5 text-slate-600" />
        <h2 className="text-lg font-semibold">System Webhook URL</h2>
      </div>
      <p className="text-sm text-slate-600 mb-2">
        This URL receives all webhook calls and stores them in the database.
      </p>
      <code className="block p-3 bg-slate-50 rounded border text-sm font-mono break-all">
        {webhookUrl || 'Loading...'}
      </code>
    </div>
  );
}
