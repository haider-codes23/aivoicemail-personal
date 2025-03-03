
export interface UserData {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  company_name?: string;
}

export interface CustomerCreationResult {
  success: boolean;
  customer_id?: string;
  method?: string;
  message?: string;
  error?: any;
}
