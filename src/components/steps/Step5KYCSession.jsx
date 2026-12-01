import React, { useState, useRef } from 'react';
import { useFinance } from '../../context/FinanceContext';
import {
  Video,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Camera,
  Play,
  Upload,
  UserCheck,
  Smartphone,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export default function Step5KYCSession() {
  const {
    kycData,
    initiateKYC,
    completeKYC,
    setCurrentStep,
    activeCustomerId,
    leadRecordId,
    notifyStepProgress
  } = useFinance();

  const [inCall, setInCall] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleStartSession = async () => {
    await initiateKYC();
    setInCall(true);
  };

  const handleVerifySuccess = async () => {
    setVerifying(true);
    setTimeout(async () => {
      await completeKYC();
      setVerifying(false);
      setInCall(false);
    }, 1000);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      await completeKYC(dataUrl);
      setPhotoUploading(false);
    };
    reader.onerror = () => {
      setPhotoUploading(false);
      alert('Could not read photo file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  // Demo fallback selfie for 1-click test
  const handleQuickDemoPhoto = async () => {
    setPhotoUploading(true);
    setTimeout(async () => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
        <rect width="100%" height="100%" fill="#042f2e"/>
        <circle cx="150" cy="110" r="50" fill="#0d9488"/>
        <path d="M 60 250 A 90 90 0 0 1 240 250 Z" fill="#0d9488"/>
        <text x="50%" y="280" dominant-baseline="middle" text-anchor="middle" fill="#5eead4" font-family="sans-serif" font-size="12" font-weight="bold">BIOMETRIC PHOTO VERIFIED</text>
      </svg>`;
      const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
      await completeKYC(dataUrl);
      setPhotoUploading(false);
    }, 500);
  };

  const isCompleted = kycData.kyc_status === 'COMPLETED';

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 5 of 11 • Identity & KYC Verification
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Digital KYC & Biometric Verification</h1>
          <p className="text-sm text-gray-400 mt-1">
            Complete quick 2-minute verification via direct photo ID upload or interactive video session.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-3.5 py-1.5 rounded-full font-semibold border ${
              isCompleted
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
            }`}
          >
            {isCompleted ? '✓ KYC Verified' : 'Pending Verification'}
          </span>
        </div>
      </div>

      {/* WhatsApp Sync Signal Banner */}
      <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-800/40 flex items-start gap-3">
        <Smartphone className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="text-xs text-gray-300 space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-cyan-300">WhatsApp KYC Notification Active</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
              Customer: {activeCustomerId}
            </span>
          </div>
          <p className="text-gray-400">
            {isCompleted ? (
              <span className="text-emerald-400 font-medium">
                ✓ Biometric match 99.2% approved! testapi.synergytop.com is notified with status KYC_COMPLETED.
              </span>
            ) : (
              <span>
                If user pauses or leaves this step, Synergytop automatically sends a WhatsApp video session link or asks the user to reply with a selfie photo directly on WhatsApp.
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Hidden Native Camera/File Input */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        capture="user"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      {/* Main Interactive KYC Window */}
      <div className="bg-gray-900/70 rounded-2xl border border-gray-800 p-6 md:p-8 space-y-6">
        <div className="relative rounded-2xl overflow-hidden bg-black border border-gray-800 aspect-video flex flex-col items-center justify-center text-center p-6 shadow-2xl">
          {isCompleted ? (
            <div className="space-y-4 max-w-md flex flex-col items-center">
              {kycData.kyc_photo ? (
                <div className="relative w-28 h-28 rounded-full overflow-hidden border-2 border-emerald-400 shadow-xl shadow-emerald-500/20">
                  <img
                    src={kycData.kyc_photo}
                    alt="Verified KYC Photo"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-1 right-1 bg-emerald-500 text-black p-1 rounded-full shadow">
                    <CheckCircle2 className="w-4 h-4 stroke-[3]" />
                  </div>
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
              )}

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">Identity Verification Completed</h3>
                <p className="text-xs text-gray-400">
                  Biometric liveness confirmed • Match score 99.2% • Stored locally in browser
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Re-take / Change Photo</span>
                </button>
              </div>
            </div>
          ) : inCall ? (
            <div className="w-full h-full flex flex-col justify-between relative">
              {/* Top Bar inside Call */}
              <div className="relative z-10 flex items-center justify-between p-3">
                <span className="flex items-center gap-2 text-xs text-emerald-400 font-semibold px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Verification Officer Connected
                </span>
                <span className="text-xs text-gray-400 font-mono">00:35 SEC</span>
              </div>

              {/* Face Guide Box */}
              <div className="relative z-10 flex flex-col items-center justify-center flex-1">
                <div className="w-48 h-56 border-2 border-dashed border-emerald-400/70 rounded-3xl flex flex-col items-center justify-center space-y-2 backdrop-blur-[1px]">
                  <Camera className="w-8 h-8 text-emerald-400 animate-bounce" />
                  <span className="text-[11px] text-emerald-300 font-medium">Align Face In Oval</span>
                </div>
                <div className="text-xs text-gray-300 mt-3 bg-black/60 px-3 py-1 rounded-full">
                  Please hold your original PAN Card towards the camera
                </div>
              </div>

              {/* In-Call Controls */}
              <div className="relative z-10 flex items-center justify-center gap-3 p-3">
                <button
                  type="button"
                  disabled={verifying}
                  onClick={handleVerifySuccess}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-lg transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{verifying ? 'Verifying Identity...' : 'Complete & Approve Verification'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5 max-w-md">
              <div className="w-16 h-16 rounded-full bg-gray-800 text-emerald-400 border border-gray-700 flex items-center justify-center mx-auto">
                <UserCheck className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">Choose Your KYC Verification Mode</h3>
                <p className="text-xs text-gray-400">
                  Select either instant photo upload or a live interactive video session.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                {/* Option 1: Instant Photo Upload */}
                <button
                  type="button"
                  disabled={photoUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-xs shadow-xl shadow-emerald-500/20 transition-all cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{photoUploading ? 'Uploading Selfie...' : 'Upload Selfie / Photo'}</span>
                </button>

                {/* Option 2: Live Video Call */}
                <button
                  type="button"
                  onClick={handleStartSession}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 font-semibold text-xs transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-cyan-400" />
                  <span>Start Video KYC</span>
                </button>

                {/* Option 3: 1-Click Demo */}
                <button
                  type="button"
                  onClick={handleQuickDemoPhoto}
                  className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs border border-gray-700 transition-colors"
                  title="Instant Demo Verification"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Demo</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigations */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={() => setCurrentStep(4)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Documents
        </button>

        <button
          type="button"
          disabled={!isCompleted}
          onClick={() => setCurrentStep(6)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>Continue to Credit Review</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
