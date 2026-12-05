import React from 'react';
import type { DecisionDef } from '../../types/simulation';

interface DecisionCardProps {
  decision: DecisionDef | null;
  patternPoints: Record<string, number>;
  /** Who is being observed, for the waiting state ("shopper", "usuário"). */
  subject?: string;
}

const Step: React.FC<{ icon: string; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <div className="flex items-center gap-3">
    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-lg">{icon}</div>
    <div className="flex-1">
      <p className="text-[10px] text-gray-400 uppercase tracking-wider">{title}</p>
      {children}
    </div>
  </div>
);

const Arrow = () => (
  <div className="flex justify-center">
    <div className="text-gray-500 text-lg">↓</div>
  </div>
);

const DecisionCard: React.FC<DecisionCardProps> = ({ decision, patternPoints, subject = 'usuário' }) => {
  if (!decision) {
    return (
      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Decisão em Tempo Real
        </h3>
        <div className="text-center py-4">
          <div className="text-2xl mb-2 opacity-40">🎯</div>
          <p className="text-xs text-gray-500 italic">Aguardando comportamento do {subject}...</p>
          <p className="text-[10px] text-gray-600 mt-1">A Fluence analisa sinais e decide qual intervenção mostrar</p>
        </div>
      </div>
    );
  }

  const confidence = Math.min((patternPoints[decision.pattern] || 0) * 12, 95);

  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
        Decisão em Tempo Real
      </h3>

      <div key={decision.action} className="bg-gradient-to-br from-green-500/20 to-teal-500/20 border border-green-500/30 rounded-xl p-4 space-y-3 animate-fadeIn">
        <Step icon="📊" title="Pattern Detectado">
          <p className="text-sm font-semibold text-white flex items-center gap-2">
            {decision.emoji} {decision.patternLabel}
            <span className="text-xs font-normal text-green-400">({Math.round(confidence)}%)</span>
          </p>
        </Step>
        <Arrow />
        <Step icon="🎯" title="Ação Escolhida">
          <p className="text-sm font-mono text-teal-400">{decision.action}</p>
        </Step>
        <Arrow />
        <Step icon="💬" title="Intervenção Exibida">
          <p className="text-sm text-white">"{decision.message}"</p>
        </Step>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between">
          <span className="text-[10px] text-gray-500">⚡ Decisão tomada em &lt;50ms</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-medium">
            ATIVO
          </span>
        </div>
      </div>
    </div>
  );
};

export default DecisionCard;
