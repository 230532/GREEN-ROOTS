import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Droplet, Package, Wrench } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Navigation from '@/components/Navigation';

const HomePage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const categories = [
    {
      id: 'liquids',
      name: t('liquids'),
      icon: Droplet,
      description: t('liquidsDesc'),
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'fertilizers',
      name: t('fertilizers'),
      icon: Package,
      description: t('fertilizersDesc'),
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 'tools',
      name: t('tools'),
      icon: Wrench,
      description: t('toolsDesc'),
      color: 'from-orange-500 to-red-500'
    }
  ];

  return (
    <>
      <Helmet>
        <title>{t('home')} - {t('appTitle')}</title>
        <meta name="description" content="Browse quality farming products at Green Roots." />
      </Helmet>
      
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 pb-12">
        <Navigation />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              {t('welcome')}
            </h1>
            <p className="text-xl text-gray-600">
              {t('subtitle')}
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  onClick={() => navigate(`/products/${category.id}`)}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer transform transition-all hover:scale-105 hover:shadow-xl group"
                >
                  <div className={`h-48 bg-gradient-to-br ${category.color} flex items-center justify-center group-hover:opacity-90 transition-opacity`}>
                    <Icon className="w-24 h-24 text-white" />
                  </div>
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">{category.name}</h2>
                    <p className="text-gray-600">{category.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </main>
      </div>
    </>
  );
};

export default HomePage;