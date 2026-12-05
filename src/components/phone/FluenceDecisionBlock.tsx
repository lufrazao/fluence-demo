import React, { useState } from 'react';
import type { AppEvent, DecisionDef } from '../../types/simulation';

const ACCENTS = {
  violet: {
    box: 'from-violet-50 to-indigo-50 border-violet-200',
    tag: 'text-violet-500 bg-violet-100',
    button: 'text-violet-600 border-violet-200 hover:bg-violet-50',
  },
  orange: {
    box: 'from-orange-50 to-amber-50 border-orange-200',
    tag: 'text-orange-400 bg-orange-100',
    button: 'text-orange-600 border-orange-200 hover:bg-orange-50',
  },
};

interface FluenceDecisionBlockProps {
  decision: DecisionDef | null;
  accent: keyof typeof ACCENTS;
  onEvent: (event: AppEvent) => void;
  onNavigate: (screen: string) => void;
}

function now() {
  return new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

/**
 * In-app Fluence Decision Support block: the intervention Fluence chose for the
 * pattern it detected. Sits above the app's bottom nav so it never covers content.
 */
const FluenceDecisionBlock: React.FC<FluenceDecisionBlockProps> = ({ decision, accent, onEvent, onNavigate }) => {
  const [dismissed, setDismissed] = useState<string | null>(null);

  if (!decision || dismissed === decision.action) return null;
  const colors = ACCENTS[accent];

  return (
    <div className="flex-shrink-0 px-3 pt-2 pb-1 bg-white">
      {/* Fades in after a short delay, like the Shopify block: the decision lands, then the UI adapts. */}
      <div
        key={decision.action}
        className={`bg-gradient-to-r ${colors.box} border rounded-xl p-3 space-y-2 animate-fadeIn`}
        style={{ animationDelay: '600ms', animationFillMode: 'both' }}
      >
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-800">{decision.emoji} {decision.message}</h3>
            {decision.body && <p className="text-xs text-gray-600 mt-1">{decision.body}</p>}
          </div>
          <span className={`text-[8px] font-medium px-1.5 py-0.5 rounded ${colors.tag}`}>Fluence</span>
          <button
            aria-label="Dispensar sugestão"
            onClick={() => {
              setDismissed(decision.action);
              onEvent({ type: 'fluence_dismiss', label: 'Dispensou sugestão Fluence', detail: decision.action, time: now() });
            }}
            className="text-gray-400 hover:text-gray-600 text-sm leading-none"
          >
            ×
          </button>
        </div>
        {decision.buttonText && (
          <button
            onClick={() => {
              onEvent({ type: 'fluence_action_click', label: `Clicou em "${decision.buttonText}"`, detail: decision.action, time: now() });
              setDismissed(decision.action);
              if (decision.navigateTo) onNavigate(decision.navigateTo);
            }}
            className={`w-full text-sm font-medium bg-white border rounded-lg py-2 transition-colors ${colors.button}`}
          >
            {decision.buttonText}
          </button>
        )}
      </div>
    </div>
  );
};

export default FluenceDecisionBlock;
