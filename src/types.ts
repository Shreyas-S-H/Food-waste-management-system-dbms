export interface Donor {
  donor_id: number;
  donor_name: string;
  donor_type: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface NGO {
  ngo_id: number;
  ngo_name: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface FoodDonation {
  donation_id: number;
  donor_id: number;
  ngo_id: number | null;
  food_name: string;
  quantity: number;
  unit: string;
  prepared_on: string;
  expiry_datetime: string;
  status: 'Available' | 'Accepted' | 'Picked Up' | 'Delivered' | 'Cancelled';
  notes: string;
  
  // Joined parameters
  donor_name?: string;
  ngo_name?: string;
}

export interface DeliveryAgent {
  agent_id: number;
  agent_name: string;
  phone: string;
  vehicle_no: string;
  license_no: string;
}

export interface Delivery {
  delivery_id: number;
  donation_id: number;
  agent_id: number;
  pickup_datetime: string | null;
  delivered_datetime: string | null;
  status: 'Pending' | 'Picked Up' | 'Delivered';
  
  // Joined parameters
  food_name?: string;
  agent_name?: string;
  ngo_name?: string;
  quantity?: number;
  unit?: string;
}

export interface Recipient {
  recipient_id: number;
  delivery_id: number | null;
  recipient_name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  
  // Aggregate parameter
  dependent_count?: number;
}

export interface Dependent {
  recipient_id: number;
  dep_name: string;
  age: number;
  sex: string;
  birth_date: string;
}

export interface SQLReportResult {
  headers: string[];
  rows: any[][];
}
