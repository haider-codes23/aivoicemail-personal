
import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface BookingSystemOptionsProps {
  selectedBookingSystem: string;
  onBookingSystemChange: (value: string) => void;
}

const BookingSystemOptions: React.FC<BookingSystemOptionsProps> = ({
  selectedBookingSystem,
  onBookingSystemChange,
}) => {
  const bookingSystems = [
    { id: "sevenRooms", label: "SevenRooms" },
    { id: "openTable", label: "OpenTable" },
    { id: "cargoWise", label: "CargoWise" },
    { id: "googleCalendar", label: "Google Calendar" },
    { id: "other", label: "Other" }
  ];
  
  return (
    <div className="grid grid-cols-2 gap-3">
      {bookingSystems.map((system) => (
        <div key={system.id} className="flex items-center space-x-2">
          <Checkbox 
            id={system.id}
            checked={selectedBookingSystem === system.id}
            onCheckedChange={() => {
              if (selectedBookingSystem !== system.id) {
                onBookingSystemChange(system.id);
              }
            }}
          />
          <Label 
            htmlFor={system.id}
            className="text-sm font-normal cursor-pointer"
          >
            {system.label}
          </Label>
        </div>
      ))}
    </div>
  );
};

export default BookingSystemOptions;
