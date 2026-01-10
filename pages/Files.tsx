
import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, Check, AlertCircle, Loader2, Sparkles, X, BrainCircuit } from 'lucide-react';
import { analyzeDocument } from '../services/gemini';
import { FileDocument } from '../types';

export const Files: React.FC = () => {
  const [files, setFiles] = useState<FileDocument[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isAnalyzing) return;

    setIsAnalyzing(true);
    setError(null);
    
    const placeholderId = `analyzing-${Date.now()}`;
    const placeholderFile: FileDocument = {
      id: placeholderId,
      name: file.name,
      type: file.type,
      uploadDate: new Date().toLocaleDateString(),
      summary: "MILA is analyzing...",
    };
    setFiles(prev => [placeholderFile, ...prev]);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      const mimeType = file.type;

      try {
        const analysis = await analyzeDocument(base64Data, mimeType);
        
        const newFile: FileDocument = {
          ...placeholderFile,
          summary: analysis.summary || "Analysis complete. No summary extracted.",
          content: "Processed"
        };

        setFiles(prev => prev.map(f => f.id === placeholderId ? newFile : f));
      } catch (err) {
        setError("Neural Link Saturated. Failed to analyze document.");
        setFiles(prev => prev.filter(f => f.id !== placeholderId));
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-4 pb-24 h-full flex flex-col no-scrollbar bg-[#0b0c10]">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-white tracking-tight uppercase italic flex items-center gap-3">
            <Sparkles size={22} className="text-[#66fcf1]" />
            Data Harvester
        </h1>
        <div className="relative">
          <input 
            type="file" 
            id="file-upload" 
            ref={fileInputRef}
            className="hidden" 
            accept="image/*,application/pdf"
            onChange={handleFileUpload}
            disabled={isAnalyzing}
          />
          <label 
            htmlFor="file-upload"
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest cursor-pointer transition-all ${isAnalyzing ? 'bg-[#45a29e] text-black opacity-60' : 'bg-[#66fcf1] text-black hover:scale-105'}`}
          >
            {isAnalyzing ? <Loader2 size={16} className="animate-spin"/> : <UploadCloud size={16} />}
            {isAnalyzing ? "Analyzing..." : "Upload & Scan"}
          </label>
        </div>
      </div>

      <div className="bg-[#1f2833]/50 border border-[#333] p-4 rounded-2xl text-[#45a29e] text-xs flex items-start gap-3 mb-6">
        <BrainCircuit size={28} className="shrink-0 text-[#66fcf1] opacity-50" />
        <p className="font-bold uppercase tracking-wider leading-relaxed">
            <strong className="text-[#66fcf1]">MILA_VISION_UPLINK:</strong> Upload CARB certs or registration docs. The Vision-OCR Droid will extract compliance data to update fleet records.
        </p>
      </div>
      
      {error && (
        <div className="bg-[#fc4445]/10 border border-[#fc4445]/30 p-3 rounded-lg text-white text-sm flex items-center gap-3 mb-4">
           <AlertCircle size={18} className="text-[#fc4445]"/> {error}
        </div>
      )}

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
        {files.length === 0 && (
          <div className="text-center py-16 text-[#45a29e]">
            <FileText size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-black uppercase tracking-[4px]">Vault Empty</p>
            <p className="text-xs mt-1">Upload a document to begin harvesting.</p>
          </div>
        )}

        {files.map((file) => (
          <div key={file.id} className="bg-[#1f2833] p-5 rounded-[1.5rem] border border-[#333] animate-in fade-in slide-in-from-bottom-3">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-black/50 rounded-xl border border-[#333]">
                  <FileText size={24} className="text-[#66fcf1]" />
                </div>
                <div>
                  <h3 className="font-black text-white truncate max-w-[200px]">{file.name}</h3>
                  <p className="text-xs text-[#45a29e] font-mono">{file.uploadDate}</p>
                </div>
              </div>
              <div className={`text-xs font-black uppercase flex items-center gap-1.5 ${file.id.startsWith('analyzing') ? 'text-[#fce181]' : 'text-[#66fcf1]'}`}>
                {file.id.startsWith('analyzing') ? <Loader2 size={12} className="animate-spin" /> : <Check size={14} />}
                {file.id.startsWith('analyzing') ? "Scanning" : "Complete"}
              </div>
            </div>
            
            {file.summary && (
              <div className="bg-black/50 p-4 rounded-lg text-sm text-[#c5c6c7] mt-2 border border-[#333]">
                <span className="font-black text-[#66fcf1] block mb-2 text-xs uppercase tracking-widest">MILA Analysis:</span>
                <p className="text-xs leading-relaxed font-mono">{file.summary}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
