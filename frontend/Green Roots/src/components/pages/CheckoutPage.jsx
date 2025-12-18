import React from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CartProvider } from '@/contexts/CartContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Navigation from '@/components/Navigation';

const CheckoutPageContent = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{t('checkout')} - {t('appTitle')}</title>
      </Helmet>
      
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 pb-12">
        <Navigation />
        
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button
            onClick={() => navigate('/cart')}
            variant="ghost"
            className="mb-6 text-gray-700 hover:text-green-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('cart')}
          </Button>
          
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
             <div className="flex justify-center mb-6">
                <div className="bg-yellow-100 p-4 rounded-full">
                  <AlertTriangle className="w-12 h-12 text-yellow-600" />
                </div>
             </div>
             <h1 className="text-3xl font-bold text-gray-800 mb-4">Checkout Disabled</h1>
             <p className="text-gray-600 text-lg mb-8 max-w-lg mx-auto">
                We apologize for the inconvenience. The purchase functionality is currently disabled for system maintenance and updates. Please check back later.
             </p>
             <Button 
               onClick={() => navigate('/')} 
               className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
             >
               Return to Home
             </Button>
          </div>
        </main>
      </div>
    </>
  );
};

const CheckoutPage = () => {
  return (
    <CartProvider>
      <CheckoutPageContent />
    </CartProvider>
  );
};

export default CheckoutPage;