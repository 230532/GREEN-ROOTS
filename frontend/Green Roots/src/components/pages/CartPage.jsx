import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Plus, Minus, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CartProvider, useCart } from '@/contexts/CartContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Navigation from '@/components/Navigation';

const CartPageContent = () => {
  const navigate = useNavigate();
  const { cart, updateQuantity, removeFromCart, getTotal } = useCart();
  const { t, formatCurrency } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{t('cart')} - {t('appTitle')}</title>
      </Helmet>
      
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 pb-12">
        <Navigation />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button
            onClick={() => navigate('/')}
            variant="ghost"
            className="mb-6 text-gray-700 hover:text-green-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('backToHome')}
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-8">{t('cart')}</h1>
          
          {cart.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <p className="text-gray-600 text-lg mb-4">{t('emptyCart')}</p>
              <Button onClick={() => navigate('/')} className="bg-green-600 hover:bg-green-700 text-white">
                {t('startShopping')}
              </Button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {cart.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="bg-white rounded-xl shadow-lg p-4 sm:p-6"
                  >
                    <div className="flex flex-col sm:flex-row gap-6">
                      <div className="w-full sm:w-32 h-32 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{item.name}</h3>
                        
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-3">
                            <Button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              variant="outline"
                              size="sm"
                              className="w-8 h-8 p-0"
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="text-lg font-semibold text-gray-800 w-8 text-center">{item.quantity}</span>
                            <Button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              variant="outline"
                              size="sm"
                              className="w-8 h-8 p-0"
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <span className="text-xl font-bold text-green-600">{formatCurrency(item.price * item.quantity)}</span>
                            <Button
                              onClick={() => removeFromCart(item.id)}
                              variant="ghost"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2"
                            >
                              <Trash2 className="w-5 h-5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              <div className="lg:col-span-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl shadow-lg p-6 sticky top-24"
                >
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('orderSummary')}</h2>
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-gray-600">
                      <span>{t('subtotal')}</span>
                      <span>{formatCurrency(getTotal())}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>{t('shipping')}</span>
                      <span className="text-green-600">{t('free')}</span>
                    </div>
                    <div className="border-t pt-3">
                      <div className="flex justify-between text-xl font-bold text-gray-800">
                        <span>{t('total')}</span>
                        <span className="text-green-600">{formatCurrency(getTotal())}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Purchase Disabled Notice */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4 flex gap-3 items-start">
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-yellow-800">Purchasing Disabled</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        We are currently updating our payment system. You can view items and add to cart, but checkout is temporarily disabled.
                      </p>
                    </div>
                  </div>

                  <Button
                    disabled
                    className="w-full bg-gray-400 cursor-not-allowed text-white py-6 rounded-lg font-semibold"
                  >
                    {t('checkout')} (Disabled)
                  </Button>
                </motion.div>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
};

const CartPage = () => {
  return (
    <CartProvider>
      <CartPageContent />
    </CartProvider>
  );
};

export default CartPage;