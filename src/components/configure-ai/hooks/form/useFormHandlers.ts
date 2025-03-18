
import { FormData } from "../../utils/formValidation";
import { KeyValuePair } from "../../KeyValuePairInput";

export function useFormHandlers(
  formData: FormData, 
  setFormData: React.Dispatch<React.SetStateAction<FormData>>,
  setSupportKeyValuePairs: React.Dispatch<React.SetStateAction<KeyValuePair[]>>,
  setSelectedBookingSystem: React.Dispatch<React.SetStateAction<string>>
) {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };
  
  const handleBookingSystemChange = (value: string) => {
    setSelectedBookingSystem(value);
    setFormData(prev => ({ ...prev, bookingSystem: value }));
  };
  
  const handleSupportKeyValuePairAdd = () => {
    setSupportKeyValuePairs(prev => [...prev, { key: "", value: "" }]);
  };
  
  const handleSupportKeyValuePairRemove = (index: number) => {
    setSupportKeyValuePairs(prev => prev.filter((_, i) => i !== index));
  };
  
  const handleSupportKeyValuePairUpdate = (index: number, field: 'key' | 'value', value: string) => {
    setSupportKeyValuePairs(prev => {
      const newPairs = [...prev];
      newPairs[index] = { ...newPairs[index], [field]: value };
      return newPairs;
    });
  };

  return {
    handleInputChange,
    handleSwitchChange,
    handleBookingSystemChange,
    handleSupportKeyValuePairAdd,
    handleSupportKeyValuePairRemove,
    handleSupportKeyValuePairUpdate
  };
}
