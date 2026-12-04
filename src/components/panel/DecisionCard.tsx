import React from 'react';
import type { AppEvent } from '../../types/simulation';

interface DecisionCardProps {
  currentDecision: string | null;
  patternPoints: Record<string, number>;
  events: AppEvent[];
}

const DECISION_INFO: Record<string, {
  pattern: string;
  patternLabel: string;
  emoji: string;
  actionLabel: string;
  message: string;
}> = {
  fit_guidance: {
    pattern: 'fit_concern',
    patternLabel: 'Fit Concern',
    emoji: '📏',
    actionLabel: 'fit_guidance',
    message: 'Precisa de ajuda com o tamanho?',
  },
  show_return_policy: {
    pattern: 'return_concern',
    patternLabel: 'Return Concern',
    emoji: '↩️',
    actionLabel: 'show_return_policy',
    message: 'Compre sem preocupação',
  },
  show_delivery_info: {
    pattern: 'delivery_concern',
    patternLabel: 'Delivery Concern',
    emoji: '🚚',
    actionLabel: 'show_delivery_info',
    message: 'Entrega rápida',
  },
  show_reviews: {
    pattern: 'validation_needed',
    patternLabel: 'Validation Needed',
    emoji: '⭐',
    actionLabel: 'show_reviews',
    message: '89 avaliações verificadas',
  },
  assist_checkout: {
    pattern: 'ready_to_buy',
    patternLabel: 'Ready to Buy',
    emoji: '✓',
    actionLabel: 'assist_checkout',
    message: 'Pronta para finalizar?',
  },
  simplify_choice: {
    pattern: 'comparison_needed',
    patternLabel: 'Comparison Needed',
    emoji: '🤔',
    actionLabel: 'simplify_choice',
    message: 'Comparando opções?',
  },
};

const DecisionCard: React.FC<DecisionCardProps> = ({ currentDecision, patternPoints, events }) => {
  const decisionEvent = [...events].reverse().find(e => e.type === 'fluence_decision');
  const info = currentDecision ? DECISION_INFO[currentDecision] : null;

  if (!info) {
    return (
      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Decisão em Tempo Real
        </h3>
        <div className="text-center py-4">
          <div className="text-2xl mb-2 opacity-40">🎯</div>
          <p className="text-xs text-gray-500 italic">Aguardando comportamento do shopper...</p>
          <p className="text-[10px] text-gray-600 mt-1">A Fluence analisa sinais e decide qual intervenção mostrar</p>
        </div>
      </div>
    );
  }

  const confidence = Math.min((patternPoints[info.pattern] || 0) * 12, 95);
  const timeSince = decisionEvent ?
    Math.round((Date.now() - new Date().setHours(
      parseInt(decisionEvent.time.split(':')[0]),
      parseInt(decisionEvent.time.split(':')[1]),
      parseInt(decisionEvent.time.split(':')[2])
    )) / 1000) : 0;

  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
        Decisão em Tempo Real
      </h3>

      <div className="bg-gradient-to-br from-green-500/20 to-teal-500/20 border border-green-500/30 rounded-xl p-4 space-y-3 animate-fadeIn">
        {/* Pattern detected */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-lg">
            📊
          </div>
          <div className="flex-1">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Pattern Detectado</p>
            <p className="text-sm font-semibold text-white flex items-center gap-2">
              {info.emoji} {info.patternLabel}
              <span className="text-xs font-normal text-green-400">({Math.round(confidence)}%)</span>
            </p>
          </div>
        </div>

        {/* Arrow */}
        <div className="flex justify-center">
          <div className="text-gray-500 text-lg">↓</div>
        </div>

        {/* Action chosen */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-lg">
            🎯
          </div>
          <div className="flex-1">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Ação Escolhida</p>
            <p className="text-sm font-mono text-teal-400">{info.actionLabel}</p>
          </div>
        </div>

        {/* Arrow */}
        <div className="flex justify-center">
          <div className="text-gray-500 text-lg">↓</div>
        </div>

        {/* Intervention shown */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-lg">
            💬
          </div>
          <div className="flex-1">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Intervenção Exibida</p>
            <p className="text-sm text-white">"{info.message}"</p>
          </div>
        </div>

        {/* Timing */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-between">
          <span className="text-[10px] text-gray-500">
            ⚡ Decisão tomada em &lt;50ms
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-medium">
            ATIVO
          </span>
        </div>
      </div>
    </div>
  );
};

export default DecisionCard;
