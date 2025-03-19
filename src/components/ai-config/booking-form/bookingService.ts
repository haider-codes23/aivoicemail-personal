
import { supabase } from "@/integrations/supabase/client";

export const updateBookingSettings = async (
  userId: string, 
  serviceDescription: string, 
  requiredInfo: string, 
  openingHours: string
) => {
  const { error } = await supabase
    .from('user_settings')
    .update({
      booking_service_description: serviceDescription,
      booking_required_info: requiredInfo,
      booking_opening_hours: openingHours
    })
    .eq('user_id', userId);

  if (error) throw error;
};

export const updateBlandAIPathway = async (
  userId: string, 
  serviceDescription: string, 
  requiredInfo: string, 
  openingHours: string
) => {
  const { error } = await supabase.functions.invoke('update-bland-booking-pathway', {
    body: {
      userId,
      serviceDescription,
      requiredInfo,
      openingHours
    }
  });

  if (error) {
    console.error('Error updating Bland AI pathway:', error);
    throw new Error('Failed to update Bland AI pathway');
  }
  
  console.log('Successfully updated Bland AI pathway');
};
