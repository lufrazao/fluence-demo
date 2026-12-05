import type { SignalRule, TraitDef, PatternDef, MemoryData, ApiOutputDef, DecisionDef } from '../types/simulation';

// Shopify app signals - based on actual Web Pixel implementation
export const SHOPIFY_SIGNALS: SignalRule[] = [
  // Page views
  { match: { type: 'page_view' }, traits: { engagement: 1 } },
  { match: { type: 'product_click' }, traits: { product_interest: 2, engagement: 1 } },

  // Size behavior
  { match: { type: 'size_change' }, traits: { size_uncertainty: 2 }, patterns: { fit_concern: 2 } },
  { match: { type: 'size_guide_open' }, traits: { size_uncertainty: 3 }, patterns: { fit_concern: 4 } },

  // Policy interest
  { match: { type: 'returns_policy_open' }, traits: { risk_averse: 3 }, patterns: { return_concern: 3 } },
  { match: { type: 'shipping_info_open' }, traits: { delivery_conscious: 2 }, patterns: { delivery_concern: 3 } },

  // Reviews
  { match: { type: 'reviews_open' }, traits: { social_proof_seeker: 3 }, patterns: { validation_needed: 3 } },

  // Cart behavior
  { match: { type: 'add_to_cart' }, traits: { purchase_intent: 4 }, patterns: { ready_to_buy: 5 } },

  // Fluence actions
  { match: { type: 'fluence_decision' }, traits: { engagement: 1 } },
  { match: { type: 'fluence_action_click' }, traits: { engagement: 2 }, patterns: { fluence_engaged: 3 } },
];

export const SHOPIFY_TRAITS: Record<string, TraitDef> = {
  engagement: { label: 'Engajado', labelNegative: 'Baixo engajamento', maxPoints: 10 },
  product_interest: { label: 'Interessado no produto', maxPoints: 8 },
  size_uncertainty: { label: 'Dúvidas sobre tamanho', maxPoints: 8 },
  risk_averse: { label: 'Avesso a risco', maxPoints: 8 },
  delivery_conscious: { label: 'Preocupado com entrega', maxPoints: 6 },
  social_proof_seeker: { label: 'Busca validação social', maxPoints: 8 },
  purchase_intent: { label: 'Intenção de compra', maxPoints: 10 },
};

export const SHOPIFY_PATTERNS: Record<string, PatternDef> = {
  fit_concern: {
    icon: '📏',
    name: 'Fit Concern',
    description: 'Shopper demonstra dúvidas sobre tamanho/ajuste',
  },
  return_concern: {
    icon: '↩️',
    name: 'Return Concern',
    description: 'Shopper quer garantia de poder devolver',
  },
  delivery_concern: {
    icon: '🚚',
    name: 'Delivery Concern',
    description: 'Shopper precisa saber prazo de entrega',
  },
  validation_needed: {
    icon: '⭐',
    name: 'Validation Needed',
    description: 'Shopper busca prova social/avaliações',
  },
  ready_to_buy: {
    icon: '✓',
    name: 'Ready to Buy',
    description: 'Shopper pronto para finalizar compra',
  },
  fluence_engaged: {
    icon: '🎯',
    name: 'Fluence Engaged',
    description: 'Shopper interagiu com sugestão Fluence',
  },
};

export const SHOPIFY_MEMORY: MemoryData = {
  userId: 'shopper_session_abc123',
  totalSessions: 1,
  firstSeen: 'Agora',
  lastSeen: 'Agora',
  sessionHistory: [
    { date: 'Agora', summary: 'Navegando Product Page', duration: '0:30' },
  ],
  persistentTraits: [
    { label: 'Novo visitante', detail: 'Primeira sessão', trend: '→', icon: '👤' },
  ],
};

export const SHOPIFY_API_OUTPUT: ApiOutputDef = {
  userId: 'fluence_session_abc123',
  segment: { name: 'Shopper Ativo', id: 'active_shopper', confidence: 0.85 },
  predictions: [
    {
      pattern: 'fit_concern',
      icon: '📏',
      label: 'Risco de abandono por dúvida de tamanho',
      getValue: (points) => `${Math.min(points * 10, 85)}%`,
      getCurrentSignal: (events) => {
        const sizeChanges = events.filter(e => e.type === 'size_change').length;
        return sizeChanges > 0 ? `${sizeChanges} mudanças de tamanho` : 'Monitorando';
      },
      historicalContext: 'Shoppers com 2+ mudanças de tamanho têm 3x mais abandono',
    },
    {
      pattern: 'ready_to_buy',
      icon: '✓',
      label: 'Probabilidade de conversão',
      getValue: (points) => `${Math.min(points * 8, 95)}%`,
      getCurrentSignal: (events) => {
        const hasCart = events.some(e => e.type === 'add_to_cart');
        return hasCart ? 'Item no carrinho' : 'Sem itens no carrinho';
      },
      historicalContext: 'Shoppers que adicionam ao carrinho convertem 65% mais',
    },
  ],
  recommendations: [
    {
      pattern: 'fit_concern',
      do: 'Mostrar guia de tamanhos contextual',
      avoid: 'Pop-ups intrusivos',
    },
    {
      pattern: 'return_concern',
      do: 'Destacar política de devolução',
      avoid: 'Esconder informações de troca',
    },
  ],
  communicationStyles: {
    default: {
      tone: 'Direto e confiável',
      contentPriority: ['Garantias', 'Prazo de entrega', 'Avaliações'],
      avoid: ['Urgência artificial', 'Pressão de escassez'],
    },
  },
};

export const SHOPIFY_DECISIONS: DecisionDef[] = [
  { action: 'fit_guidance', pattern: 'fit_concern', patternLabel: 'Fit Concern', emoji: '📏', message: 'Precisa de ajuda com o tamanho?' },
  { action: 'show_return_policy', pattern: 'return_concern', patternLabel: 'Return Concern', emoji: '↩️', message: 'Compre sem preocupação' },
  { action: 'show_delivery_info', pattern: 'delivery_concern', patternLabel: 'Delivery Concern', emoji: '🚚', message: 'Entrega rápida' },
  { action: 'show_reviews', pattern: 'validation_needed', patternLabel: 'Validation Needed', emoji: '⭐', message: '89 avaliações verificadas' },
  { action: 'assist_checkout', pattern: 'ready_to_buy', patternLabel: 'Ready to Buy', emoji: '✓', message: 'Pronta para finalizar?' },
  { action: 'simplify_choice', pattern: 'comparison_needed', patternLabel: 'Comparison Needed', emoji: '🤔', message: 'Comparando opções?' },
];
