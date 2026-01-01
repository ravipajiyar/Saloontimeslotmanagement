'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { io } from 'socket.io-client';
import { Upload, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function BulkUploadPage() {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    // 1. Fetch templates and previous logs
    api.get('/appointments/templates').then(res => setTemplates(res.data));
    api.get('/appointments/logs').then(res => setLogs(res.data));

    // 2. Connect to WebSockets for real-time updates
    const socket = io('http://localhost:3001');

    socket.on('notificationUpdate', (newLog) => {
      setLogs((prev) => [newLog, ...prev]);
    });

    return () => { socket.disconnect(); };
  }, []);

  const handleUpload = async () => {
    if (!file || !selectedTemplate) return alert('Please select a file and template');
    
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('templateId', selectedTemplate);

    try {
      await api.post('/appointments/bulk-upload', formData);
      alert('Upload started! Watch the live logs below.');
    } catch (err) {
      alert('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-10 max-w-5xl mx-auto bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-black mb-8 text-gray-900">Bulk Notifications</h1>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">1. Select Template</label>
            <select 
              onChange={e => setSelectedTemplate(e.target.value)} 
              className="w-full p-3 border rounded-xl bg-gray-50"
            >
              <option value="">-- Choose a template --</option>
              {templates.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">2. Upload Excel File</label>
            <input 
              type="file" 
              accept=".xlsx" 
              onChange={e => setFile(e.target.files?.[0] || null)}
              className="w-full p-2 border border-dashed border-gray-300 rounded-xl bg-gray-50"
            />
          </div>
        </div>

        <button 
          onClick={handleUpload}
          disabled={isUploading}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white p-4 rounded-xl font-bold hover:bg-blue-700 transition disabled:bg-gray-400"
        >
          {isUploading ? <Loader2 className="animate-spin" /> : <Upload size={20} />}
          {isUploading ? 'Processing...' : 'Start Bulk Notification'}
        </button>
      </div>

      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        Live Status Logs
        {isUploading && <span className="flex h-3 w-3 rounded-full bg-green-500 animate-pulse"></span>}
      </h2>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="max-h-[500px] overflow-y-auto">
          {logs.length === 0 ? (
            <p className="p-10 text-center text-gray-500 italic">No notification logs found.</p>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase">Recipient</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase">Status</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log, i) => (
                  <tr key={i} className="hover:bg-gray-50 animate-in fade-in slide-in-from-top-1">
                    <td className="p-4 font-medium text-gray-700">{log.recipient || log.email}</td>
                    <td className="p-4">
                      {log.status === 'success' ? (
                        <span className="flex items-center gap-1 text-green-600 text-sm font-bold">
                          <CheckCircle size={16} /> Success
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-600 text-sm font-bold">
                          <XCircle size={16} /> Failed
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-gray-500">{log.message || 'Legacy log'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}