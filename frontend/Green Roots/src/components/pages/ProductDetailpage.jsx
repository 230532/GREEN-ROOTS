import React from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/Navigation';
import { useToast } from '@/components/ui/use-toast';

const ProductDetailPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  return (
    <>
      <Helmet>
        <title>Product Details - Green Roots Farming Marketplace</title>
        <meta name="description" content="View detailed information about farming products at Green Roots marketplace." />
      </Helmet>
      
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
        <Navigation />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button
            onClick={() => navigate(-1)}
            variant="ghost"
            className="mb-6 text-gray-700 hover:text-green-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <p className="text-gray-600">Product detail view coming soon!</p>
          </div>
        </main>
      </div>
    </>
  );
};

export default ProductDetailPage;