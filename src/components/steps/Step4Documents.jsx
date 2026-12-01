import React, { useState, useRef } from 'react';
import { useFinance } from '../../context/FinanceContext';
import {
  Upload,
  CheckCircle2,
  FileText,
  ArrowRight,
  ArrowLeft,
  Image as ImageIcon,
  Eye,
  X,
  Sparkles,
  Smartphone,
  AlertCircle
} from 'lucide-react';

export default function Step4Documents() {
  const {
    documents,
    updateDocumentStatus,
    updateDocumentFile,
    notifyStepProgress,
    evaluateStepRequirements,
    setCurrentStep,
    leadRecordId,
    activeCustomerId
  } = useFinance();

  const [activeUploadId, setActiveUploadId] = useState(null);
  const [previewModalDoc, setPreviewModalDoc] = useState(null);
  const fileInputRefs = useRef({});

  const handleFileChange = (docId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setActiveUploadId(docId);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const fileMetadata = {
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        type: file.type
      };
      updateDocumentFile(docId, fileMetadata, dataUrl);
      setActiveUploadId(null);
    };
    reader.onerror = () => {
      setActiveUploadId(null);
      alert('Could not read the selected file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  // Demo fallback upload generator for instant testing
  const handleQuickDemoUpload = (docId) => {
    setActiveUploadId(docId);
    setTimeout(() => {
      // Create a lightweight SVG placeholder Data URL
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" viewBox="0 0 400 250">
        <rect width="100%" height="100%" fill="#064e3b"/>
        <text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" fill="#34d399" font-family="sans-serif" font-size="16" font-weight="bold">VERIFIED DOCUMENT</text>
        <text x="50%" y="60%" dominant-baseline="middle" text-anchor="middle" fill="#a7f3d0" font-family="sans-serif" font-size="13">${docId.toUpperCase()}</text>
        <text x="50%" y="75%" dominant-baseline="middle" text-anchor="middle" fill="#6ee7b7" font-family="sans-serif" font-size="11">CUSTOMER: ${activeCustomerId || 'CUST-TF'}</text>
      </svg>`;
      const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

      updateDocumentFile(docId, { name: `${docId}_verified.svg`, size: '14.2 KB' }, dataUrl);
      setActiveUploadId(null);
    }, 400);
  };

  const { missing, completed } = evaluateStepRequirements ? evaluateStepRequirements(4) : { missing: [], completed: [] };
  const allVerified = documents.every((d) => d.status === 'VERIFIED');

  const handleContinue = async () => {
    if (notifyStepProgress) {
      await notifyStepProgress(4, 'Documents Hub', {
        completed_documents: completed,
        missing_documents: missing
      });
    }
    setCurrentStep(5);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 4 of 11 • Document Checklist & Image Hub
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Upload Required Documents</h1>
          <p className="text-sm text-gray-400 mt-1">
            Upload clear digital copies or photos of your identification and income documents. Files are stored locally and verified in real-time.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold">
            {documents.filter((d) => d.status === 'VERIFIED').length} / {documents.length} Verified
          </span>
        </div>
      </div>

      {/* WhatsApp & Synergytop Sync Signal Card */}
      <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-800/40 flex items-start gap-3">
        <Smartphone className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="text-xs text-gray-300 space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-cyan-300">Synergytop WhatsApp Bot Connected</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
              Lead: {leadRecordId || 'Active'}
            </span>
          </div>
          <p className="text-gray-400">
            {missing.length > 0 ? (
              <>
                <span className="text-amber-400 font-medium">Pending items:</span>{' '}
                {missing.map((id) => documents.find((d) => d.id === id)?.name || id).join(', ')}.
                Synergytop automation sends WhatsApp prompt templates to customer so they can directly reply with photo attachments on WhatsApp!
              </>
            ) : (
              <span className="text-emerald-400 font-medium">
                ✓ All mandatory documents received! Synergytop lead status is updated to READY for Digital KYC.
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="space-y-4">
        {documents.map((doc) => {
          const isVerified = doc.status === 'VERIFIED';
          const hasPreview = Boolean(doc.previewUrl);

          return (
            <div
              key={doc.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                isVerified
                  ? 'bg-emerald-950/20 border-emerald-800/40'
                  : 'bg-gray-900/60 border-gray-800'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Thumbnail or Icon */}
                {hasPreview ? (
                  <button
                    type="button"
                    onClick={() => setPreviewModalDoc(doc)}
                    className="relative group w-14 h-14 rounded-xl overflow-hidden border border-emerald-500/40 shrink-0 bg-black cursor-pointer shadow-md"
                    title="Click to zoom image"
                  >
                    <img
                      src={doc.previewUrl}
                      alt={doc.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Eye className="w-4 h-4 text-white" />
                    </div>
                  </button>
                ) : (
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      isVerified
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-gray-800 text-gray-400 border border-gray-700'
                    }`}
                  >
                    <FileText className="w-5 h-5" />
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white">{doc.name}</h3>
                    {doc.required && (
                      <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 font-semibold">
                        Mandatory
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400">
                    {doc.fileName ? (
                      <span className="text-emerald-300 font-medium">
                        File: {doc.fileName} {doc.fileSize ? `(${doc.fileSize})` : ''}
                      </span>
                    ) : (
                      'Accepts: JPG, PNG, WebP, PDF (Max 5MB)'
                    )}
                    {doc.updatedAt && (
                      <span className="ml-2 text-emerald-400">• Verified at {doc.updatedAt}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status & Actions */}
              <div className="flex flex-wrap items-center gap-2 self-end md:self-auto">
                {/* Hidden Native File Input */}
                <input
                  type="file"
                  ref={(el) => (fileInputRefs.current[doc.id] = el)}
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileChange(doc.id, e)}
                  className="hidden"
                />

                {isVerified ? (
                  <>
                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Verified
                    </span>
                    {hasPreview && (
                      <button
                        type="button"
                        onClick={() => setPreviewModalDoc(doc)}
                        className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs transition-colors"
                        title="View Full Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRefs.current[doc.id]?.click()}
                      className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs transition-colors"
                    >
                      Change
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={activeUploadId === doc.id}
                      onClick={() => fileInputRefs.current[doc.id]?.click()}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs shadow-md transition-all cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{activeUploadId === doc.id ? 'Reading File...' : 'Upload Image / File'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickDemoUpload(doc.id)}
                      className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs border border-gray-700 transition-colors"
                      title="1-Click Simulated Upload for quick testing"
                    >
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>Demo</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigations */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={() => setCurrentStep(3)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Application
        </button>

        <button
          type="button"
          disabled={!allVerified}
          onClick={handleContinue}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>Continue to Digital KYC</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Full Preview Modal */}
      {previewModalDoc && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl space-y-4 p-5">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div>
                <h4 className="text-sm font-bold text-white">{previewModalDoc.name}</h4>
                <p className="text-xs text-gray-400">Stored locally in browser cache</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalDoc(null)}
                className="p-1 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden bg-black flex items-center justify-center max-h-[350px]">
              <img
                src={previewModalDoc.previewUrl}
                alt="Document Full Preview"
                className="max-h-[350px] w-auto object-contain"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-gray-400 pt-2">
              <span>Status: <strong className="text-emerald-400">VERIFIED</strong></span>
              <button
                type="button"
                onClick={() => setPreviewModalDoc(null)}
                className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-medium"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
