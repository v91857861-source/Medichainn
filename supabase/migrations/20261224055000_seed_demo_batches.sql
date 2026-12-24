/*
# Seed demo medicine batches

1. Data
- Insert 35 medicine batches (tablet sheets) with varied expiry dates so the dashboard
  shows a realistic mix of valid, expiring-soon, and expired stock across manufacturers
  and supply-chain holders.
2. Security
- No changes; data insert only (RLS policies from the previous migration apply).
*/

INSERT INTO batches (batch_code, medicine_name, dosage, manufacturer, manufacture_date, expiry_date, quantity, current_holder) VALUES
('MC-PHA-8K2QZT', 'Paracetamol', '500 mg tablets', 'Pharma Labs Ltd', '2025-01-10', '2026-01-15', 420, 'Pharma Labs Ltd'),
('MC-PHA-3M7VBN', 'Amoxicillin', '250 mg capsules', 'BioCure Pharma', '2024-11-02', '2025-12-20', 265, 'City Care Pharmacy'),
('MC-PHA-9T4XWQ', 'Ibuprofen', '400 mg tablets', 'Pharma Labs Ltd', '2025-02-14', '2027-02-14', 780, 'MediDist Logistics'),
('MC-PHA-1R6LKP', 'Metformin', '850 mg tablets', 'HealWell Inc', '2024-09-18', '2026-03-01', 340, 'City Care Pharmacy'),
('MC-PHA-5W2DJHE', 'Amlodipine', '5 mg tablets', 'CardioTrust Labs', '2025-03-22', '2026-06-30', 190, 'MediDist Logistics'),
('MC-PHA-7B9FRYU', 'Omeprazole', '20 mg capsules', 'BioCure Pharma', '2024-12-05', '2025-11-30', 410, 'City Care Pharmacy'),
('MC-PHA-2N8CSAQ', 'Azithromycin', '500 mg tablets', 'HealWell Inc', '2025-04-01', '2026-04-01', 150, 'Pharma Labs Ltd'),
('MC-PHA-6H3MKZB', 'Losartan', '50 mg tablets', 'CardioTrust Labs', '2025-01-25', '2027-01-25', 605, 'MediDist Logistics'),
('MC-PHA-4P7GVTD', 'Cetirizine', '10 mg tablets', 'Pharma Labs Ltd', '2025-05-11', '2026-05-11', 920, 'City Care Pharmacy'),
('MC-PHA-8S1QWXR', 'Atorvastatin', '20 mg tablets', 'CardioTrust Labs', '2024-10-30', '2025-12-31', 275, 'City Care Pharmacy'),
('MC-PHA-3V5NBKM', 'Ciprofloxacin', '500 mg tablets', 'BioCure Pharma', '2025-06-08', '2026-08-15', 130, 'MediDist Logistics'),
('MC-PHA-9D2TZLP', 'Pantoprazole', '40 mg tablets', 'HealWell Inc', '2025-02-19', '2027-02-19', 540, 'Pharma Labs Ltd'),
('MC-PHA-1K8HJWQ', 'Montelukast', '10 mg tablets', 'Pharma Labs Ltd', '2025-03-27', '2026-09-27', 385, 'City Care Pharmacy'),
('MC-PHA-6M4RCVB', 'Gabapentin', '300 mg capsules', 'BioCure Pharma', '2024-08-16', '2025-10-31', 220, 'MediDist Logistics'),
('MC-PHA-5T1YNSD', 'Levothyroxine', '50 mcg tablets', 'CardioTrust Labs', '2025-04-14', '2026-04-30', 470, 'City Care Pharmacy'),
('MC-PHA-7J6PQEUA', 'Diclofenac', '50 mg tablets', 'Pharma Labs Ltd', '2025-01-03', '2026-01-03', 310, 'Pharma Labs Ltd'),
('MC-PHA-2W9XBCK', 'Clarithromycin', '250 mg tablets', 'BioCure Pharma', '2025-05-23', '2027-05-23', 175, 'MediDist Logistics'),
('MC-PHA-4F3DLZH', 'Insulin Glargine', '100 IU/ml pen', 'HealWell Inc', '2025-06-30', '2026-03-31', 88, 'City Care Pharmacy'),
('MC-PHA-8R5VGNT', 'Salbutamol', '100 mcg inhaler', 'Pharma Labs Ltd', '2025-02-08', '2026-02-08', 260, 'MediDist Logistics'),
('MC-PHA-1L7TQMP', 'Warfarin', '5 mg tablets', 'CardioTrust Labs', '2024-11-27', '2025-11-15', 145, 'City Care Pharmacy'),
('MC-PHA-6B2KWZE', 'Clopidogrel', '75 mg tablets', 'CardioTrust Labs', '2025-03-15', '2027-03-15', 395, 'Pharma Labs Ltd'),
('MC-PHA-9N4MDYH', 'Prednisolone', '5 mg tablets', 'HealWell Inc', '2025-04-26', '2026-04-26', 230, 'City Care Pharmacy'),
('MC-PHA-3Q8VJXC', 'Doxycycline', '100 mg capsules', 'BioCure Pharma', '2025-05-05', '2026-10-05', 505, 'MediDist Logistics'),
('MC-PHA-5Z7PHRKS', 'Furosemide', '40 mg tablets', 'Pharma Labs Ltd', '2024-12-18', '2025-12-05', 180, 'City Care Pharmacy'),
('MC-PHA-2D6TLMW', 'Sertraline', '50 mg tablets', 'HealWell Inc', '2025-01-20', '2026-07-20', 340, 'Pharma Labs Ltd'),
('MC-PHA-7X3BGQV', 'Tramadol', '50 mg capsules', 'BioCure Pharma', '2025-02-11', '2026-02-11', 205, 'MediDist Logistics'),
('MC-PHA-4C9WNRJ', 'Candesartan', '16 mg tablets', 'CardioTrust Labs', '2025-06-17', '2027-06-17', 660, 'City Care Pharmacy'),
('MC-PHA-8Y5KSPD', 'Metoprolol', '100 mg tablets', 'CardioTrust Labs', '2025-03-09', '2026-03-09', 415, 'Pharma Labs Ltd'),
('MC-PHA-1E2VZQT', 'Ondansetron', '4 mg tablets', 'HealWell Inc', '2025-04-03', '2026-11-03', 290, 'MediDist Logistics'),
('MC-PHA-6U8NDKLM', 'Ranitidine', '150 mg tablets', 'Pharma Labs Ltd', '2024-10-07', '2025-11-01', 160, 'City Care Pharmacy'),
('MC-PHA-9G3TFHBV', 'Hydrochlorothiazide', '25 mg tablets', 'CardioTrust Labs', '2025-05-29', '2027-05-29', 370, 'MediDist Logistics'),
('MC-PHA-2A6RKCYW', 'Codeine', '30 mg tablets', 'BioCure Pharma', '2025-01-14', '2026-01-14', 120, 'City Care Pharmacy'),
('MC-PHA-5M1QXLZF', 'Levetiracetam', '500 mg tablets', 'HealWell Inc', '2025-02-26', '2026-08-26', 250, 'Pharma Labs Ltd'),
('MC-PHA-7T4VBJHN', 'Simvastatin', '40 mg tablets', 'CardioTrust Labs', '2025-03-18', '2026-03-18', 430, 'MediDist Logistics'),
('MC-PHA-3K7WDPRQ', 'Domperidone', '10 mg tablets', 'Pharma Labs Ltd', '2025-06-02', '2026-12-02', 355, 'City Care Pharmacy')
ON CONFLICT (batch_code) DO NOTHING;
