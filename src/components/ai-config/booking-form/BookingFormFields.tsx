
import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { FormErrors } from "./types";

interface BookingFormFieldsProps {
  serviceDescription: string;
  setServiceDescription: (value: string) => void;
  requiredInfo: string;
  setRequiredInfo: (value: string) => void;
  openingHours: string;
  setOpeningHours: (value: string) => void;
  errors: FormErrors;
  disabled?: boolean;
}

export const BookingFormFields: React.FC<BookingFormFieldsProps> = ({
  serviceDescription,
  setServiceDescription,
  requiredInfo,
  setRequiredInfo,
  openingHours,
  setOpeningHours,
  errors,
  disabled
}) => {
  return (
    <>
      <div className="space-y-2">
        <label htmlFor="serviceDescription" className="text-sm font-medium text-gray-700">
          Service Description (What services do you provide?) <span className="text-red-500">*</span>
        </label>
        <Textarea
          id="serviceDescription"
          placeholder="Enter a description of your service"
          value={serviceDescription}
          onChange={(e) => setServiceDescription(e.target.value)}
          className={`min-h-[100px] ${errors.serviceDescription ? "border-red-500" : ""}`}
          disabled={disabled}
        />
        {errors.serviceDescription && (
          <p className="text-red-500 text-xs mt-1">{errors.serviceDescription}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <label htmlFor="requiredInfo" className="text-sm font-medium text-gray-700">
          Required Information (What info do you need from customers?) <span className="text-red-500">*</span>
        </label>
        <Textarea
          id="requiredInfo"
          placeholder="Enter required information"
          value={requiredInfo}
          onChange={(e) => setRequiredInfo(e.target.value)}
          className={`min-h-[100px] ${errors.requiredInfo ? "border-red-500" : ""}`}
          disabled={disabled}
        />
        {errors.requiredInfo && (
          <p className="text-red-500 text-xs mt-1">{errors.requiredInfo}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <label htmlFor="openingHours" className="text-sm font-medium text-gray-700">
          Opening Hours <span className="text-red-500">*</span>
        </label>
        <Textarea
          id="openingHours"
          placeholder="Enter your opening hours"
          value={openingHours}
          onChange={(e) => setOpeningHours(e.target.value)}
          className={`min-h-[100px] ${errors.openingHours ? "border-red-500" : ""}`}
          disabled={disabled}
        />
        {errors.openingHours && (
          <p className="text-red-500 text-xs mt-1">{errors.openingHours}</p>
        )}
      </div>
    </>
  );
};
