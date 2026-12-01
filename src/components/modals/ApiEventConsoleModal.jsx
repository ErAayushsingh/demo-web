import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { X, Terminal, Copy, Check, Trash2, ArrowUpRight, ArrowDownLeft, Filter, Search } from 'lucide-react';

export default function ApiEventConsoleModal({ isOpen, onClose }) {
  const { apiLogs, clearApiLogs } = useFinance();
  const [selectedLog, setSelectedLog] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [filterQuery, setFilterQuery] = useState('');

  if (!isOpen) return null;

  const filteredLogs = apiLogs.filter(
    (l) =>
      l.eventName.toLowerCase().includes(filterQuery.toLowerCase()) ||
      l.direction.toLowerCase().includes(filterQuery.toLowerCase()) ||
      l.sourceSystem.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const activeLog = selectedLog || (filteredLogs.length > 0 ? filteredLogs[0] : null);

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(typeof text === 'string' ? text : JSON.stringify(text, null, 2));
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-[#0b0f19] border border-gray-800 rounded-2xl w-full max-w-6xl h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-[#0e1322]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                API Event Inspector & Payload Console
                <span className="text-xs px-2 py-0.2 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono">
                  {apiLogs.length} Events Logged
                </span>
              </h2>
              <p className="text-[11px] text-gray-400">
                Envelope specification conforming to Section 4 & Section 7.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={clearApiLogs}
              className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-red-400 text-xs border border-gray-700 transition-colors"
              title="Clear Event Log"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs border border-gray-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body: Split Left / Right */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left: Event Stream List */}
          <div className="md:col-span-5 border-r border-gray-800 flex flex-col bg-[#090d16] overflow-hidden">
            {/* Search Filter */}
            <div className="p-3 border-b border-gray-800">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Filter events (e.g. kyc, lead, sanction)..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-800/60">
              {filteredLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-500">
                  No API events found matching filter.
                </div>
              ) : (
                filteredLogs.map((log) => {
                  const isSelected = activeLog && activeLog.id === log.id;
                  const isOutbound = log.direction === 'OUTBOUND';

                  return (
                    <div
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className={`p-3 cursor-pointer text-xs transition-colors flex items-start gap-2.5 ${
                        isSelected
                          ? 'bg-cyan-950/40 border-l-2 border-cyan-400'
                          : 'hover:bg-gray-800/40'
                      }`}
                    >
                      <span
                        className={`p-1 rounded-md shrink-0 mt-0.5 ${
                          isOutbound
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {isOutbound ? (
                          <ArrowUpRight className="w-3 h-3" />
                        ) : (
                          <ArrowDownLeft className="w-3 h-3" />
                        )}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono font-bold text-white truncate">
                            {log.eventName}
                          </span>
                          <span className="text-[10px] text-gray-500 shrink-0">
                            {new Date(log.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-gray-400 mt-1">
                          <span className="truncate">{log.sourceSystem}</span>
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                              log.httpCode === 200 || log.httpCode === 202
                                ? 'bg-emerald-950 text-emerald-300'
                                : 'bg-amber-950 text-amber-300'
                            }`}
                          >
                            HTTP {log.httpCode || 202}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Selected Event Details & cURL */}
          <div className="md:col-span-7 flex flex-col bg-[#0b0f19] overflow-hidden">
            {activeLog ? (
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Top Info Bar */}
                <div className="flex items-center justify-between pb-3 border-b border-gray-800">
                  <div>
                    <span className="text-[10px] uppercase text-cyan-400 font-semibold tracking-wider">
                      Event Envelope • {activeLog.direction}
                    </span>
                    <h3 className="text-base font-bold text-white font-mono">{activeLog.eventName}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(activeLog.curlCommand, 'curl')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-mono text-gray-300 border border-gray-700 transition-colors"
                      title="Copy cURL Command"
                    >
                      {copiedKey === 'curl' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy cURL</span>
                    </button>
                    <button
                      onClick={() => handleCopy(activeLog.requestPayload, 'json')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-mono text-cyan-300 border border-gray-700 transition-colors"
                      title="Copy JSON Payload"
                    >
                      {copiedKey === 'json' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy JSON</span>
                    </button>
                  </div>
                </div>

                {/* Request Envelope JSON View */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="font-semibold">Standard Common Envelope (Section 4):</span>
                    <span className="font-mono text-[11px] text-gray-500">ID: {activeLog.id}</span>
                  </div>
                  <pre className="p-4 rounded-xl bg-black/70 border border-gray-800 text-[11px] font-mono text-cyan-300 overflow-x-auto leading-relaxed shadow-inner">
                    {JSON.stringify(activeLog.requestPayload, null, 2)}
                  </pre>
                </div>

                {/* Response / ACK View */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="font-semibold">API Gateway Acknowledgment Response (Section 11):</span>
                    <span className="font-mono text-[11px] text-emerald-400">{activeLog.status}</span>
                  </div>
                  <pre className="p-4 rounded-xl bg-black/70 border border-gray-800 text-[11px] font-mono text-emerald-300/90 overflow-x-auto leading-relaxed shadow-inner">
                    {JSON.stringify(activeLog.responsePayload, null, 2)}
                  </pre>
                </div>

                {/* cURL Snippet */}
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-gray-400">Reproducible Terminal cURL:</span>
                  <pre className="p-3.5 rounded-xl bg-gray-900/80 border border-gray-800 text-[10px] font-mono text-gray-300 overflow-x-auto">
                    {activeLog.curlCommand}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-gray-500">
                Select an event from the stream to inspect details.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
