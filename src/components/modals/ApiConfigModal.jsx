import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { X, Globe, Key, Radio } from 'lucide-react';

export default function ApiConfigModal({ isOpen, onClose }) {
  const { apiConfig, updateApiConfig } = useFinance();
  const [baseUrl, setBaseUrl] = useState(apiConfig.apiBaseUrl);
  const [token, setToken] = useState(apiConfig.bearerToken);
  const [isLive, setIsLive] = useState(apiConfig.isLiveApi);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    updateApiConfig({
      apiBaseUrl: baseUrl,
      bearerToken: token,
      isLiveApi: isLive
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#0f1422] border border-gray-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-6 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">API Settings</h2>
          </div>
          <p className="text-xs text-gray-400">
            Configure backend connection parameters for Test Finance.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300">API Base URL</label>
            <input
              type="url"
              required
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-700 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300">Bearer Token</label>
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-700 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-gray-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-lg transition-all"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
