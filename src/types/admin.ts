
export interface UserData {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  cheslinPhoneNumber: string | null;
  webhookUrl: string | null;
  role: 'admin' | 'user';
  createdAt: string;
}
