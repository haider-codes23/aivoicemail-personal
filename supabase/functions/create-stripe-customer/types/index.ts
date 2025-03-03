
export interface UserData {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  company_name?: string;
}

export interface CustomerCreationResult {
  success: boolean;
  message: string;
  customer_id?: string;
  method?: string;
  error?: any;
}
