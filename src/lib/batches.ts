import { supabase } from './supabase';
import type { Batch, BatchHistory, Proof, ProofType } from './types';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateBatchCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return `MC-PHA-${code}`;
}

export interface RegisterBatchInput {
  medicine_name: string;
  dosage: string;
  manufacturer: string;
  manufacture_date: string;
  expiry_date: string;
  quantity: number;
}

export async function getBatches(): Promise<Batch[]> {
  const { data, error } = await supabase
    .from('batches')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function registerBatch(input: RegisterBatchInput): Promise<Batch> {
  const { data, error } = await supabase
    .from('batches')
    .insert({ ...input, batch_code: generateBatchCode(), current_holder: input.manufacturer })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export interface TransferInput {
  batch_code: string;
  to_party: string;
  note: string;
}

export async function transferBatch({ batch_code, to_party, note }: TransferInput): Promise<Batch> {
  const { data: batch, error: findError } = await supabase
    .from('batches')
    .select('*')
    .eq('batch_code', batch_code.trim().toUpperCase())
    .maybeSingle();
  if (findError) throw findError;
  if (!batch) throw new Error('No medicine batch found with this code.');

  const { error: insertError } = await supabase.from('transfers').insert({
    batch_id: batch.id,
    from_party: batch.current_holder,
    to_party: to_party,
    note: note || null,
  });
  if (insertError) throw insertError;

  const { data: updated, error: updateError } = await supabase
    .from('batches')
    .update({ current_holder: to_party })
    .eq('id', batch.id)
    .select()
    .single();
  if (updateError) throw updateError;
  return updated;
}

export async function getBatchByCode(batchCode: string): Promise<BatchHistory> {
  const { data: batch, error } = await supabase
    .from('batches')
    .select('*')
    .eq('batch_code', batchCode.trim().toUpperCase())
    .maybeSingle();
  if (error) throw error;
  if (!batch) throw new Error('No medicine batch found with this code.');

  const { data: transfers, error: historyError } = await supabase
    .from('transfers')
    .select('*')
    .eq('batch_id', batch.id)
    .order('created_at', { ascending: true });
  if (historyError) throw historyError;
  return { batch, transfers: transfers ?? [] };
}

export async function getProofs(batchId: string): Promise<Proof[]> {
  const { data, error } = await supabase
    .from('validation_proofs')
    .select('*')
    .eq('batch_id', batchId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getProofCounts(batchIds: string[]): Promise<Record<string, number>> {
  if (batchIds.length === 0) return {};
  const { data, error } = await supabase
    .from('validation_proofs')
    .select('batch_id')
    .in('batch_id', batchIds);
  if (error) throw error;
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    counts[row.batch_id] = (counts[row.batch_id] ?? 0) + 1;
  }
  return counts;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function uploadProof(
  batchId: string,
  batchCode: string,
  file: File,
  title: string,
  proofType: ProofType,
): Promise<Proof> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('File is too large. Maximum size is 10 MB.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${batchId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('validation-proofs')
    .upload(path, file, { contentType: file.type || 'application/octet-stream' });
  if (uploadError) throw uploadError;

  const { data: urlData } = supabase.storage.from('validation-proofs').getPublicUrl(path);

  const { data, error } = await supabase
    .from('validation_proofs')
    .insert({
      batch_id: batchId,
      title: title.trim() || safeName,
      proof_type: proofType,
      file_name: file.name,
      file_size: file.size,
      mime_type: file.type || 'application/octet-stream',
      file_url: urlData.publicUrl,
      storage_path: path,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProof(proof: Proof): Promise<void> {
  const { error: storageError } = await supabase.storage
    .from('validation-proofs')
    .remove([proof.storage_path]);
  if (storageError) throw storageError;
  const { error } = await supabase.from('validation_proofs').delete().eq('id', proof.id);
  if (error) throw error;
}
