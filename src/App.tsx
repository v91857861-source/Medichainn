import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Verify from '@/pages/Verify';
import Manufacturer from '@/pages/Manufacturer';
import Distributor from '@/pages/Distributor';
import Pharmacy from '@/pages/Pharmacy';
import ProofUploader from '@/pages/ProofUploader';
import Dashboard from '@/pages/Dashboard';
import Scanner from '@/pages/Scanner';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Verify />} />
          <Route path="/manufacturer" element={<Manufacturer />} />
          <Route path="/distributor" element={<Distributor />} />
          <Route path="/pharmacy" element={<Pharmacy />} />
          <Route path="/upload-proof" element={<ProofUploader />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
