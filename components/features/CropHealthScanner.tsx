import React, { useState } from 'react';
import { Upload, X, CheckCircle, AlertTriangle, RefreshCw, Save, Loader2 } from 'lucide-react';
import { Button, Badge } from '../ui/Common';
import { QRCodeCanvas } from 'qrcode.react';

interface CropHealthScannerProps {
  onClose: () => void;
  landName: string;
  landId: string;
}

type ScanStatus = 'idle' | 'scanning' | 'complete';

export const CropHealthScanner: React.FC<CropHealthScannerProps> = ({ onClose, landName, landId }) => {
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImage(ev.target?.result as string);
        simulateScan();
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const simulateScan = () => {
    setStatus('scanning');
    setTimeout(() => {
      setStatus('complete');
      setResult({
        score: 72,
        status: 'Moderate',
        issue: 'Early signs of Nitrogen Deficiency',
        recommendation: 'Apply nitrogen-rich fertilizer (Urea) in split doses. Monitor leaf color for 3 days.',
        id: 'SCAN-' + Date.now()
      });
    }, 2500);
  };

  const handleSave = async () => {
    if (!result) return;
    setIsSaving(true);

    const scanRecord = {
      scanId: result.id,
      landId: landId,
      landName: landName,
      date: new Date().toISOString(),
      score: result.score,
      status: result.status,
      issue: result.issue,
      recommendation: result.recommendation
    };

    // 1. Persist to Local Storage (History)
    try {
      const history = JSON.parse(localStorage.getItem('krishi_scan_history') || '[]');
      localStorage.setItem('krishi_scan_history', JSON.stringify([scanRecord, ...history]));

      // 2. Add to Activity Log (so it shows on Timeline)
      // We check if activities exist, if so we append, otherwise we assume default mock + new one (logic simplified here)
      // In a real app, we would manage a centralized store.
      const activityLog = JSON.parse(localStorage.getItem('krishi_activities') || '[]');
      const newActivity = {
        id: `ACT-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'scan',
        label: `Health Scan: ${landName}`,
        status: 'completed',
        details: `Score: ${result.score}%. ${result.issue}`,
        landId: landId
      };
      localStorage.setItem('krishi_activities', JSON.stringify([newActivity, ...activityLog]));

      // 3. Sync with Backend API
      await fetch('/api/scans/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scanRecord)
      });
      
    } catch (error) {
      console.warn("Mock API: Saved locally, but sync failed or was mocked.");
    } finally {
      // Simulate network delay for UX
      setTimeout(() => {
        setIsSaving(false);
        onClose();
      }, 800);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {status === 'idle' && (
        <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors relative">
           <input 
            type="file" 
            accept="image/*" 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleFileChange}
           />
           <div className="p-4 bg-white rounded-full shadow-sm mb-3">
             <Upload size={32} className="text-primary" />
           </div>
           <p className="font-medium text-gray-700">Tap to take photo or upload</p>
           <p className="text-xs text-gray-400 mt-1">Supports JPG, PNG (Max 5MB)</p>
        </div>
      )}

      {status === 'scanning' && (
        <div className="flex flex-col items-center justify-center h-64">
           <div className="relative">
             <div className="w-24 h-24 rounded-full border-4 border-gray-200"></div>
             <div className="absolute top-0 left-0 w-24 h-24 rounded-full border-4 border-ai border-t-transparent animate-spin"></div>
             {image && (
               <img src={image} alt="Scanning" className="absolute top-2 left-2 w-20 h-20 rounded-full object-cover opacity-50" />
             )}
           </div>
           <h3 className="mt-6 text-lg font-bold text-gray-800 animate-pulse">Analyzing Crop Health...</h3>
           <p className="text-sm text-gray-500">Identifying pests and deficiencies</p>
        </div>
      )}

      {status === 'complete' && result && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-4 mb-6 bg-soft p-4 rounded-xl border border-green-100">
             <div className="relative">
                <svg className="w-20 h-20 transform -rotate-90">
                  <circle cx="40" cy="40" r="36" stroke="#e5e7eb" strokeWidth="8" fill="transparent" />
                  <circle cx="40" cy="40" r="36" stroke={result.score > 70 ? '#4CAF50' : '#FFD54F'} strokeWidth="8" fill="transparent" strokeDasharray={226} strokeDashoffset={226 - (226 * result.score) / 100} />
                </svg>
                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center flex-col">
                   <span className="text-xl font-bold text-gray-800">{result.score}</span>
                </div>
             </div>
             <div>
                <Badge variant={result.score > 70 ? 'success' : 'warning'}>{result.status}</Badge>
                <h4 className="font-bold text-gray-800 mt-1">{result.issue}</h4>
             </div>
          </div>

          <div className="space-y-4">
             <div className="bg-white border rounded-xl p-4 shadow-sm">
                <h5 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                   <CheckCircle size={16} className="text-fresh" /> AI Recommendation
                </h5>
                <p className="text-sm text-gray-600 leading-relaxed">{result.recommendation}</p>
             </div>

             <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200">
                <div className="text-xs text-gray-500">
                   <p className="font-semibold text-gray-700">Scan ID: {result.id}</p>
                   <p>Land: {landName}</p>
                </div>
                <QRCodeCanvas value={`https://krishi-sakhi.app/scan/${result.id}`} size={48} />
             </div>
          </div>
          
          <div className="mt-6 flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setStatus('idle')}>
              <RefreshCw size={16} className="mr-2" /> New Scan
            </Button>
            <Button className="flex-1" onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} 
              {isSaving ? 'Saving...' : 'Save Result'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};