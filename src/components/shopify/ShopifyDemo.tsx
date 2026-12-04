import React, { useState, useEffect } from 'react';
import ShopifyProductPage from './ShopifyProductPage';
import type { AppEvent } from '../../types/simulation';

function now() {
  return new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

interface ShopifyDemoProps {
  fluenceEnabled: boolean;
  onEvent: (event: AppEvent) => void;
  onDecisionChange?: (decision: string | null) => void;
}

const PRODUCTS = [
  { id: 1, name: 'Jaqueta Puffer Premium', price: 349.90, emoji: '🧥', category: 'outerwear' },
  { id: 2, name: 'Tênis Running Pro', price: 299.90, emoji: '👟', category: 'footwear' },
  { id: 3, name: 'Mochila Urban 30L', price: 189.90, emoji: '🎒', category: 'bags' },
  { id: 4, name: 'Relógio Smart Watch', price: 599.90, emoji: '⌚', category: 'electronics' },
];

const ShopifyDemo: React.FC<ShopifyDemoProps> = ({ fluenceEnabled, onEvent, onDecisionChange }) => {
  const [screen, setScreen] = useState<'home' | 'product' | 'cart'>('home');
  const [cartCount, setCartCount] = useState(0);
  const [currentDecision, setCurrentDecision] = useState<string | null>(null);
  const [sessionStarted, setSessionStarted] = useState(false);

  // Start session event on mount
  useEffect(() => {
    if (!sessionStarted) {
      onEvent({
        type: 'session_start',
        label: 'Shopper entrou na loja',
        detail: 'fluence_session_id gerado',
        time: now(),
      });
      setSessionStarted(true);
    }
  }, [sessionStarted, onEvent]);

  const handleNavigate = (target: string) => {
    if (target === 'product') {
      setScreen('product');
      setCurrentDecision(null); // Reset decision when entering product page
      onEvent({
        type: 'page_view',
        label: 'Visualizou produto',
        detail: 'Product Page',
        time: now(),
      });
    } else if (target === 'home') {
      setScreen('home');
      onEvent({
        type: 'page_view',
        label: 'Voltou para home',
        detail: 'Collection Page',
        time: now(),
      });
    } else if (target === 'cart') {
      setScreen('cart');
      onEvent({
        type: 'page_view',
        label: 'Abriu carrinho',
        detail: 'Cart Page',
        time: now(),
      });
    }
  };

  const handleAddToCart = () => {
    setCartCount(prev => prev + 1);
  };

  const handleDecisionChange = (decision: string) => {
    setCurrentDecision(decision);
    onDecisionChange?.(decision);
    onEvent({
      type: 'fluence_decision',
      label: `Fluence decidiu: ${decision}`,
      detail: `action="${decision}"`,
      time: now(),
    });
  };

  if (screen === 'product') {
    return (
      <ShopifyProductPage
        fluenceEnabled={fluenceEnabled}
        onEvent={(e) => {
          onEvent(e);
          if (e.type === 'add_to_cart') {
            handleAddToCart();
          }
        }}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        currentDecision={currentDecision}
        onDecisionChange={handleDecisionChange}
      />
    );
  }

  if (screen === 'cart') {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="flex items-center px-4 py-3 border-b border-gray-100">
          <button onClick={() => handleNavigate('home')} className="text-gray-600">
            ← Continuar comprando
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <span className="text-6xl mb-4">🛒</span>
          <h2 className="text-lg font-semibold text-gray-900">
            {cartCount > 0 ? `${cartCount} ${cartCount === 1 ? 'item' : 'itens'} no carrinho` : 'Carrinho vazio'}
          </h2>
          {cartCount > 0 && (
            <button className="mt-4 bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold">
              Finalizar compra
            </button>
          )}
        </div>
      </div>
    );
  }

  // Home / Collection view
  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <span className="text-lg font-bold text-gray-900">DemoShop</span>
        <button onClick={() => handleNavigate('cart')} className="relative">
          🛒
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* Collection */}
      <div className="flex-1 overflow-y-auto p-4">
        <h2 className="text-sm font-semibold text-gray-500 mb-3">Destaques</h2>
        <div className="grid grid-cols-2 gap-3">
          {PRODUCTS.map(product => (
            <button
              key={product.id}
              onClick={() => {
                onEvent({
                  type: 'product_click',
                  label: `Clicou em ${product.name}`,
                  detail: product.category,
                  time: now(),
                });
                handleNavigate('product');
              }}
              className="bg-gray-50 rounded-xl p-4 text-left hover:bg-gray-100 transition-colors"
            >
              <div className="text-4xl mb-2">{product.emoji}</div>
              <h3 className="text-xs font-medium text-gray-900 line-clamp-2">{product.name}</h3>
              <p className="text-sm font-bold text-gray-900 mt-1">
                R${product.price.toFixed(2).replace('.', ',')}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 text-center">
        <p className="text-[10px] text-gray-400">
          Clique em um produto para ver o bloco Fluence em ação
        </p>
      </div>
    </div>
  );
};

export default ShopifyDemo;
