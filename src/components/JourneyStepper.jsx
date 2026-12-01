import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { JOURNEY_STEPS } from '../data/constants';
import { Check, ChevronRight } from 'lucide-react';

export default function JourneyStepper() {
  const { currentStep, setCurrentStep } = useFinance();

  return (
    <div className="bg-[#0b101c] border-b border-gray-800/80 px-4 lg:px-8 py-3 overflow-x-auto scrollbar-none">
      <div className="max-w-7xl mx-auto flex items-center gap-1.5 min-w-[950px]">
        {JOURNEY_STEPS.map((step, idx) => {
          const isDone = currentStep > step.id;
          const isCurrent = currentStep === step.id;

          return (
            <React.Fragment key={step.id}>
              <button
                onClick={() => setCurrentStep(step.id)}
                className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all border ${
                  isCurrent
                    ? 'bg-emerald-950/70 border-emerald-500/60 shadow-lg shadow-emerald-950/40 text-white'
                    : isDone
                    ? 'bg-gray-900/60 border-gray-800 hover:border-gray-700 text-gray-300'
                    : 'bg-transparent border-transparent hover:bg-gray-900/30 text-gray-500'
                }`}
              >
                {/* Step Circle Badge */}
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-all ${
                    isDone
                      ? 'bg-emerald-500 text-black font-bold'
                      : isCurrent
                      ? 'bg-white text-black font-bold shadow-sm'
                      : 'bg-gray-800 text-gray-400 group-hover:bg-gray-700'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.id}
                </div>

                {/* Step Labels */}
                <div className="truncate">
                  <div className={`text-xs font-semibold tracking-wide ${isCurrent ? 'text-white' : isDone ? 'text-gray-200' : 'text-gray-400'}`}>
                    {step.title}
                  </div>
                  <div className="text-[10px] text-gray-400 truncate">
                    {step.subtitle}
                  </div>
                </div>
              </button>

              {idx < JOURNEY_STEPS.length - 1 && (
                <ChevronRight className="w-3.5 h-3.5 text-gray-700 shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
