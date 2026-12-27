export type OrderStatus =
  | 'Testing Only'
  | 'Ordered'
  | 'Ready for Pickup'
  | 'Delivered';

export type MessageTemplateId =
  | 'prescription'
  | 'ready'
  | 'reminder'
  | 'custom';

export interface EyePrescription {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
}

export interface Visit {
  id: string;
  visitDate: string;
  rightEye: EyePrescription;
  leftEye: EyePrescription;
  pd: string;
  notes: string;
  advancePaid?: number | '';
  amountDue?: number | '';
  paymentSettled?: boolean;
}

export interface Customer {
  id: string;
  name: string;
  age: number | '';
  phone: string;
  status: OrderStatus;
  updatedAt?: string;
  visits: Visit[];
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}
