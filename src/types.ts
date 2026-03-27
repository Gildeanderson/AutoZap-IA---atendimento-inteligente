export interface BusinessConfig {
  name: string;
  description: string;
  hours: string;
  address: string;
  services: string;
  faq: string;
}

export interface Message {
  id: string;
  from: string;
  text: string;
  response: string;
  timestamp: any;
  status: 'received' | 'sent';
}

export interface UserProfile {
  uid: string;
  email: string;
  businessName?: string;
  whatsappConnected: boolean;
}
