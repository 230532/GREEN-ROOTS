import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sprout, Mail, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const ForgotPasswordPage = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Store reset request in localStorage
    const resetRequests = JSON.parse(localStorage.getItem('greenRootsResetRequests') || '[]');
    resetRequests.push({
      email,
      token: Math.random().toString(36).substring(2, 15),
      timestamp: Date.now()
    });
    localStorage.setItem('greenRootsResetRequests', JSON.stringify(resetRequests));
    
    setSent(true);
    toast({
      title: "Email Sent",
      description: "If an account exists with this email, you will receive a password reset link.",
    });
  };

  return (
    <>
      <Helmet>
        <title>Forgot Password - Green Roots Farming Marketplace</title>
        <meta name="description" content="Reset your Green Roots account password." />
      </Helmet>
      
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex justify-center mb-6">
              <div className="bg-green-600 p-3 rounded-full">
                <Sprout className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Forgot Password?</h1>
            <p className="text-center text-gray-600 mb-8">
              Enter your email and we'll send you a link to reset your password
            </p>
            
            {!sent ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all text-gray-800"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>
                
                <Button
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-6 rounded-lg font-semibold transition-all transform hover:scale-105"
                >
                  Send Reset Link
                </Button>
              </form>
            ) : (
              <div className="text-center space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800">
                    Password reset link has been sent to your email address.
                  </p>
                </div>
                <p className="text-sm text-gray-600">
                  Didn't receive the email? Check your spam folder or{' '}
                  <button
                    onClick={() => setSent(false)}
                    className="text-green-600 hover:text-green-700 font-medium"
                  >
                    try again
                  </button>
                </p>
              </div>
            )}
            
            <div className="mt-6">
              <Link
                to="/login"
                className="flex items-center justify-center gap-2 text-green-600 hover:text-green-700 font-medium transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Login
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default ForgotPasswordPage;