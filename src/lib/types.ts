export interface Batch {
  id: string;
  batch_code: string;
  medicine_name: string;
  dosage: string;
  manufacturer: string;
  manufacture_date: string;
  expiry_date: string;
  quantity: number;
  current_holder: string;
  created_at: string;
}

export interface Transfer {
  id: string;
  batch_id: string;
  from_party: string;
  to_party: string;
  note: string | null;
  created_at: string;
}

export type ProofType = 'photo' | 'document' | 'file';

export interface BatchHistory {
  batch: Batch;
  transfers: Transfer[];
}

export interface Proof {
  id: string;
  batch_id: string;
  title: string;
  proof_type: ProofType;
  file_name: string;
  file_size: number;
  mime_type: string;
  file_url: string;
  storage_path: string;
  created_at: string;
}

export type ExpiryStatus = 'valid' | 'expiring' | 'expired';
