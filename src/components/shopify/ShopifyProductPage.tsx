import React, { useState, useEffect } from 'react';
import type { AppEvent } from '../../types/simulation';

function now() {
  return new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

interface ShopifyProductPageProps {
  fluenceEnabled: boolean;
  onEvent: (event: AppEvent) => void;
  onNavigate: (screen: string) => void;
  cartCount: number;
  currentDecision: string | null;
  onDecisionChange: (decision: string) => void;
}

const SIZES = ['P', 'M', 'G', 'GG'];

const PRODUCT = {
  id: 1,
  name: 'Jaqueta Puffer Premium',
  price: 349.90,
  originalPrice: 449.90,
  images: ['🧥'],
  rating: 4.7,
  reviews: 89,
  category: 'outerwear',
  description: 'Jaqueta puffer premium com enchimento sintético térmico. Ideal para dias frios.',
  returnDays: 30,
  deliveryDays: '3-5 dias úteis',
};

// Simulated Fluence decision responses
const DECISIONS: Record<string, {
  action: string;
  heading: string;
  body: string;
  buttonText?: string;
}> = {
  assist_checkout: {
    action: 'assist_checkout',
    heading: '✓ Pronta para finalizar?',
    body: 'Você tem itens no carrinho. Finalize sua compra e garanta frete grátis.',
    buttonText: 'Finalizar compra',
  },
  fit_guidance: {
    action: 'fit_guidance',
    heading: '📏 Precisa de ajuda com o tamanho?',
    body: 'Vimos que você mudou o tamanho algumas vezes. Veja nosso guia de medidas.',
    buttonText: 'Ver guia de tamanhos',
  },
  show_return_policy: {
    action: 'show_return_policy',
    heading: '↩️ Compre sem preocupação',
    body: 'Troca e devolução grátis em até 30 dias. Veja nossa política completa.',
  },
  show_delivery_info: {
    action: 'show_delivery_info',
    heading: '🚚 Entrega rápida',
    body: 'Enviamos em até 24h. Prazo de entrega: 3-5 dias úteis para sua região.',
  },
  show_reviews: {
    action: 'show_reviews',
    heading: '⭐ 89 avaliações verificadas',
    body: '94% recomendam este produto. Veja o que os clientes dizem.',
    buttonText: 'Ver avaliações',
  },
  simplify_choice: {
    action: 'simplify_choice',
    heading: '🤔 Comparando opções?',
    body: 'Esta jaqueta é a mais vendida da categoria. Veja como ela se compara.',
    buttonText: 'Ver comparação',
  },
};

const ShopifyProductPage: React.FC<ShopifyProductPageProps> = ({
  fluenceEnabled,
  onEvent,
  onNavigate,
  cartCount,
  currentDecision,
  onDecisionChange,
}) => {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [sizeChanges, setSizeChanges] = useState(0);
  const [showDecisionBlock, setShowDecisionBlock] = useState(false);

  // Show decision block after delay when enabled
  useEffect(() => {
    if (fluenceEnabled && currentDecision) {
      const timer = setTimeout(() => setShowDecisionBlock(true), 800);
      return () => clearTimeout(timer);
    } else {
      setShowDecisionBlock(false);
    }
  }, [fluenceEnabled, currentDecision]);

  const handleSizeChange = (size: string) => {
    const newChanges = sizeChanges + 1;
    setSizeChanges(newChanges);
    setSelectedSize(size);

    onEvent({
      type: 'size_change',
      label: `Selecionou tamanho ${size}`,
      detail: `Mudança #${newChanges}`,
      time: now(),
    });

    // After 2+ size changes, suggest fit guidance
    if (newChanges >= 2 && fluenceEnabled) {
      onDecisionChange('fit_guidance');
    }
  };

  const handleSizeGuideClick = () => {
    onEvent({
      type: 'size_guide_open',
      label: 'Abriu guia de tamanhos',
      detail: 'fluence:size_guide_open',
      time: now(),
    });
    if (fluenceEnabled) {
      onDecisionChange('fit_guidance');
    }
  };

  const handleReturnsClick = () => {
    onEvent({
      type: 'returns_policy_open',
      label: 'Clicou em política de trocas',
      detail: 'fluence:returns_policy_open',
      time: now(),
    });
    if (fluenceEnabled) {
      onDecisionChange('show_return_policy');
    }
  };

  const handleShippingClick = () => {
    onEvent({
      type: 'shipping_info_open',
      label: 'Clicou em info de entrega',
      detail: 'fluence:shipping_info_open',
      time: now(),
    });
    if (fluenceEnabled) {
      onDecisionChange('show_delivery_info');
    }
  };

  const handleReviewsClick = () => {
    onEvent({
      type: 'reviews_open',
      label: 'Clicou em avaliações',
      detail: 'fluence:reviews_open',
      time: now(),
    });
    if (fluenceEnabled) {
      onDecisionChange('show_reviews');
    }
  };

  const handleAddToCart = () => {
    onEvent({
      type: 'add_to_cart',
      label: `Adicionou ${PRODUCT.name}`,
      detail: `R$${PRODUCT.price}`,
      category: PRODUCT.category,
      price: PRODUCT.price,
      productId: PRODUCT.id,
      productName: PRODUCT.name,
      time: now(),
    });
    // After adding to cart, show checkout help
    if (fluenceEnabled) {
      setTimeout(() => onDecisionChange('assist_checkout'), 500);
    }
  };

  const decision = currentDecision ? DECISIONS[currentDecision] : null;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button onClick={() => onNavigate('home')} className="text-gray-600">
          ← Voltar
        </button>
        <span className="text-sm font-medium text-gray-500">Jaquetas</span>
        <button onClick={() => onNavigate('cart')} className="relative">
          🛒
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Product Image */}
        <div className="bg-gray-50 p-8 flex items-center justify-center">
          <span className="text-8xl">{PRODUCT.images[0]}</span>
        </div>

        {/* Product Info */}
        <div className="p-4 space-y-4">
          {/* Title & Price */}
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{PRODUCT.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xl font-bold text-gray-900">
                R${PRODUCT.price.toFixed(2).replace('.', ',')}
              </span>
              <span className="text-sm text-gray-400 line-through">
                R${PRODUCT.originalPrice.toFixed(2).replace('.', ',')}
              </span>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                -22%
              </span>
            </div>
          </div>

          {/* Reviews */}
          <button
            onClick={handleReviewsClick}
            className="flex items-center gap-1 text-sm text-gray-600 hover:text-orange-500 transition-colors"
          >
            <span className="text-yellow-400">★</span>
            <span>{PRODUCT.rating}</span>
            <span className="text-gray-400">({PRODUCT.reviews} avaliações)</span>
          </button>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Tamanho</span>
              <button
                onClick={handleSizeGuideClick}
                className="text-xs text-orange-500 hover:underline"
              >
                Guia de tamanhos
              </button>
            </div>
            <div className="flex gap-2">
              {SIZES.map(size => (
                <button
                  key={size}
                  onClick={() => handleSizeChange(size)}
                  className={`w-12 h-12 rounded-lg border-2 font-medium transition-all ${
                    selectedSize === size
                      ? 'border-orange-500 bg-orange-50 text-orange-600'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600">{PRODUCT.description}</p>

          {/* Info Links */}
          <div className="flex gap-4 text-xs text-gray-500">
            <button onClick={handleShippingClick} className="hover:text-orange-500 underline">
              🚚 Entrega: {PRODUCT.deliveryDays}
            </button>
            <button onClick={handleReturnsClick} className="hover:text-orange-500 underline">
              ↩️ Troca até {PRODUCT.returnDays} dias
            </button>
          </div>

          {/* Fluence Decision Block */}
          {fluenceEnabled && showDecisionBlock && decision && (
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-4 space-y-2 animate-fadeIn">
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-800">{decision.heading}</h3>
                  <p className="text-xs text-gray-600 mt-1">{decision.body}</p>
                </div>
                <span className="text-[8px] text-orange-400 font-medium px-1.5 py-0.5 bg-orange-100 rounded">
                  Fluence
                </span>
              </div>
              {decision.buttonText && (
                <button
                  onClick={() => {
                    onEvent({
                      type: 'fluence_action_click',
                      label: `Clicou em "${decision.buttonText}"`,
                      detail: decision.action,
                      time: now(),
                    });
                  }}
                  className="w-full text-sm font-medium text-orange-600 bg-white border border-orange-200 rounded-lg py-2 hover:bg-orange-50 transition-colors"
                >
                  {decision.buttonText}
                </button>
              )}
            </div>
          )}

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={!selectedSize}
            className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
              selectedSize
                ? 'bg-orange-500 hover:bg-orange-600 active:scale-[0.98]'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {selectedSize ? 'Adicionar ao carrinho' : 'Selecione um tamanho'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShopifyProductPage;
