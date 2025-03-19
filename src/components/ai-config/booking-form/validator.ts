
import { FormValues, FormErrors } from "./types";

export const validateBookingForm = (values: FormValues): FormErrors => {
  const errors: FormErrors = {};

  if (!values.serviceDescription?.trim()) {
    errors.serviceDescription = "Service description is required";
  }
  
  if (!values.requiredInfo?.trim()) {
    errors.requiredInfo = "Required information is required";
  }

  if (!values.openingHours?.trim()) {
    errors.openingHours = "Opening hours are required";
  }

  return errors;
};
