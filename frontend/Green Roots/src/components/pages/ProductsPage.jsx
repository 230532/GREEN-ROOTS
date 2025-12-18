import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { CartProvider, useCart } from '@/contexts/CartContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Navigation from '@/components/Navigation';

const ProductsPageContent = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addToCart } = useCart();
  const { t, formatCurrency } = useLanguage();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const allProducts = JSON.parse(localStorage.getItem('greenRootsProducts') || '[]');
    const filtered = allProducts.filter(p => p.category === category);
    setProducts(filtered);
  }, [category]);

  const handleAddToCart = (product) => {
    addToCart(product);
    toast({
      title: t('addToCart'),
      description: `${product.name} - ${t('success') || 'Added'}`,
    });
  };

  const categoryTitle = t(category) || category;

  return (
    <>
      <Helmet>
        <title>{categoryTitle} - {t('appTitle')}</title>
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
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-8 capitalize">{categoryTitle}</h1>
          
          {products.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl shadow-sm">
              <p className="text-gray-600 text-lg">{t('noProducts')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col transform transition-all hover:scale-105 hover:shadow-xl"
                >
                  <div className="h-48 bg-gray-200 overflow-hidden relative">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-lg font-bold text-gray-800 mb-2">{product.name}</h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2 flex-1">{product.description}</p>
                    
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < product.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="text-sm text-gray-600 ml-1">({product.rating})</span>
                    </div>
                    
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-xl font-bold text-green-600">{formatCurrency(product.price)}</span>
                      <Button
                        onClick={() => handleAddToCart(product)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                        size="sm"
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        {t('addToCart')}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
};

const ProductsPage = () => {
  return (
    <CartProvider>
      <ProductsPageContent />
    </CartProvider>
  );
};

export default ProductsPage;