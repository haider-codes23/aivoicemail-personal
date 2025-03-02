
import Sidebar from "@/components/dashboard/Sidebar";
import PersonalInformationCard from "@/components/account/PersonalInformationCard";
import CheslinNumberCard from "@/components/account/CheslinNumberCard";
import UsageBillingCard from "@/components/account/UsageBillingCard";
import { SmsNotificationsCard } from "@/components/account/SMSNotificationsCard";
import { useUserSettings } from "@/hooks/useUserSettings";

export default function Account() {
  const { userSettings, isLoading, userId, refetchSettings } = useUserSettings();

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="mb-4 md:mb-8 px-2">
            <h1 className="text-lg md:text-2xl font-bold text-slate-900">Account Settings</h1>
            <p className="text-xs md:text-base text-slate-600">Manage your account details</p>
          </div>

          <div className="space-y-3 md:space-y-6 px-2">
            <PersonalInformationCard />
            <CheslinNumberCard />
            <UsageBillingCard />
            
            {!isLoading && userId && (
              <SmsNotificationsCard
                userId={userId}
                currentPhoneNumber={userSettings?.sms_notification_phone_number || null}
                enableSmsNotifications={userSettings?.enable_sms_notifications || false}
                onUpdateSettings={refetchSettings}
                disabled={!userSettings?.cheslin_phone_number}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
