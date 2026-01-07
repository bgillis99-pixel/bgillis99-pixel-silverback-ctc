
import React, { useState } from 'react';
import { UploadCloud, FileText, Check, AlertCircle } from 'lucide-react';
import { analyzeDocument } from '../services/gemini';
import { FileDocument } from '../types';

export const Files: React.FC = () => {
  const [files, setFiles] = useState<FileDocument[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      const mimeType = file.type;

      try {
        const analysis = await analyzeDocument(base64Data, mimeType);
        
        const newFile: FileDocument = {
          id: Date.now().toString(),
          name: file.name,
          type: mimeType,
          uploadDate: new Date().toLocaleDateString(),
          summary: analysis.summary,
          content: "Processed" // Placeholder
        };

        setFiles(prev => [newFile, ...prev]);
      } catch (error) {
        alert("Failed to analyze document");
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Files Vault</h1>
        <div className="relative">
          <input 
            type="file" 
            id="file-upload" 
            className="hidden" 
            accept="image/*,application/pdf"
            onChange={handleFileUpload}
          />
          <label 
            htmlFor="file-upload"
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium cursor-pointer hover:bg-blue-700 transition-colors"
          >
            <UploadCloud size={20} />
            {isAnalyzing ? "Analyzing..." : "Upload & Analyze"}
          </label>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg text-blue-800 text-sm">
        <p><strong>Note:</strong> Upload CARB certificates or vehicle registrations. The AI will automatically extract compliance status and fleet details to update your CRM.</p>
      </div>

      <div className="space-y-4">
        {files.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <FileText size={48} className="mx-auto mb-4 opacity-30" />
            <p>No files uploaded yet.</p>
          </div>
        )}

        {files.map((file) => (
          <div key={file.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <FileText size={24} className="text-slate-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 truncate max-w-[200px]">{file.name}</h3>
                  <p className="text-xs text-slate-500">{file.uploadDate}</p>
                </div>
              </div>
              <button className="text-blue-600 text-sm font-medium hover:underline">View</button>
            </div>
            
            {file.summary && (
              <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-700 mt-2 border border-slate-100">
                <span className="font-semibold text-slate-900 block mb-1">AI Analysis:</span>
                {file.summary}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
