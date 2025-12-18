import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, TrendingUp, TrendingDown, Package, DollarSign, ShoppingBag, Upload, Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import Navigation from '@/components/Navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#16a34a'];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t, formatCurrency } = useLanguage();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const chartsRef = useRef(null);
  
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'liquids',
    price: '',
    description: '',
    rating: 5,
    image: ''
  });

  useEffect(() => {
    loadProducts();
    loadOrders();
  }, []);

  const loadProducts = () => {
    const savedProducts = JSON.parse(localStorage.getItem('greenRootsProducts') || '[]');
    setProducts(savedProducts);
  };

  const loadOrders = () => {
    const savedOrders = JSON.parse(localStorage.getItem('greenRootsOrders') || '[]');
    setOrders(savedOrders);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 500000) { 
        toast({ title: "File too large", description: "Please select an image under 500KB", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct({ ...newProduct, image: reader.result });
        toast({ title: t('uploadSuccess') });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.image) {
       toast({ title: "Image required", variant: "destructive" });
       return;
    }

    const product = {
      id: Date.now().toString(),
      ...newProduct,
      price: parseFloat(newProduct.price),
      rating: parseInt(newProduct.rating),
      createdAt: new Date().toISOString()
    };
    
    const updatedProducts = [...products, product];
    localStorage.setItem('greenRootsProducts', JSON.stringify(updatedProducts));
    setProducts(updatedProducts);
    
    toast({ title: t('productAdded') });
    setNewProduct({ name: '', category: 'liquids', price: '', description: '', rating: 5, image: '' });
    setShowAddProduct(false);
  };

  const handleDeleteProduct = (id) => {
    const updatedProducts = products.filter(p => p.id !== id);
    localStorage.setItem('greenRootsProducts', JSON.stringify(updatedProducts));
    setProducts(updatedProducts);
    toast({ title: t('productDeleted') });
  };

  // Analytics Calculations
  const getTotalRevenue = () => orders.reduce((sum, order) => sum + order.total, 0);
  const getTotalProfit = () => getTotalRevenue() * 0.3;
  const getTotalLoss = () => getTotalRevenue() * 0.05;

  const getItemsAddedToday = () => {
    const today = new Date().toDateString();
    return products.filter(p => new Date(p.createdAt).toDateString() === today);
  };

  // Chart Data Preparation
  const revenueData = [
    { name: 'Revenue', value: getTotalRevenue() },
    { name: 'Profit', value: getTotalProfit() },
    { name: 'Loss', value: getTotalLoss() },
  ];

  const categoryData = products.reduce((acc, curr) => {
    const found = acc.find(i => i.name === curr.category);
    if (found) { found.value += 1; } 
    else { acc.push({ name: curr.category, value: 1 }); }
    return acc;
  }, []);

  const generatePDF = async () => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString();

    // Title
    doc.setFontSize(22);
    doc.setTextColor(22, 163, 74); // Green color
    doc.text("Green Roots - Admin Report", 14, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Generated on: ${today}`, 14, 30);

    // Summary Section
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text("Financial Summary", 14, 45);
    
    const summaryData = [
      ["Total Revenue", `Rs. ${getTotalRevenue().toFixed(2)}`],
      ["Total Profit", `Rs. ${getTotalProfit().toFixed(2)}`],
      ["Total Loss", `Rs. ${getTotalLoss().toFixed(2)}`],
      ["Total Orders", orders.length.toString()],
      ["Total Products", products.length.toString()]
    ];

    autoTable(doc, {
      startY: 50,
      head: [['Metric', 'Value']],
      body: summaryData,
      theme: 'grid',
      headStyles: { fillColor: [22, 163, 74] }
    });

    let currentY = doc.lastAutoTable.finalY + 20;

    // Items Added Today
    const itemsToday = getItemsAddedToday();
    if (itemsToday.length > 0) {
       doc.text("Items Added Today", 14, currentY);
       const itemsData = itemsToday.map(item => [item.name, item.category, `Rs. ${item.price}`]);
       
       autoTable(doc, {
         startY: currentY + 5,
         head: [['Name', 'Category', 'Price']],
         body: itemsData,
         theme: 'striped',
         headStyles: { fillColor: [22, 163, 74] }
       });
       currentY = doc.lastAutoTable.finalY + 20;
    }

    // Capture Charts
    if (chartsRef.current) {
        // We need to wait for charts to render fully if mostly hidden, but here they are visible
        const canvas = await html2canvas(chartsRef.current);
        const imgData = canvas.toDataURL('image/png');
        
        // Add new page for charts if needed
        if (currentY > 200) {
            doc.addPage();
            currentY = 20;
        }
        
        doc.text("Analytics Visualization", 14, currentY);
        // Scale image to fit A4 width
        const imgProps = doc.getImageProperties(imgData);
        const pdfWidth = doc.internal.pageSize.getWidth() - 28;
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        doc.addImage(imgData, 'PNG', 14, currentY + 10, pdfWidth, pdfHeight);
    }

    // Customer Details Table
    doc.addPage();
    doc.text("Customer Order Details", 14, 20);
    
    const customerData = orders.map(order => [
        order.customerName,
        order.customerEmail,
        new Date(order.createdAt).toLocaleDateString(),
        `Rs. ${order.total.toFixed(2)}`
    ]);

    autoTable(doc, {
      startY: 25,
      head: [['Customer', 'Email', 'Date', 'Total']],
      body: customerData,
      theme: 'striped',
      headStyles: { fillColor: [22, 163, 74] }
    });

    doc.save(`green-roots-report-${today.replace(/\//g, '-')}.pdf`);
    toast({ title: "Report Generated", description: "PDF has been downloaded successfully." });
  };

  return (
    <>
      <Helmet>
        <title>{t('admin')} - {t('appTitle')}</title>
      </Helmet>
      
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 pb-12">
        <Navigation />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <Button onClick={() => navigate('/')} variant="ghost" className="text-gray-700 hover:text-green-600 pl-0">
              <ArrowLeft className="w-4 h-4 mr-2" /> {t('backToHome')}
            </Button>
            <Button onClick={generatePDF} className="bg-green-700 hover:bg-green-800 text-white shadow-md">
              <FileText className="w-4 h-4 mr-2" /> Generate Report (PDF)
            </Button>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-8">{t('admin')}</h1>
          
          {/* Quick Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
              <div className="flex justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">{t('revenue')}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{formatCurrency(getTotalRevenue())}</p>
                </div>
                <div className="bg-green-100 p-3 rounded-full h-12 w-12 flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-emerald-500">
              <div className="flex justify-between">
                <div>
                   <p className="text-gray-500 text-sm font-medium">{t('profit')}</p>
                   <p className="text-2xl font-bold text-emerald-600 mt-1">{formatCurrency(getTotalProfit())}</p>
                </div>
                <div className="bg-emerald-100 p-3 rounded-full h-12 w-12 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
              <div className="flex justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">{t('loss')}</p>
                  <p className="text-2xl font-bold text-red-600 mt-1">{formatCurrency(getTotalLoss())}</p>
                </div>
                <div className="bg-red-100 p-3 rounded-full h-12 w-12 flex items-center justify-center">
                    <TrendingDown className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
              <div className="flex justify-between">
                <div>
                   <p className="text-gray-500 text-sm font-medium">{t('totalOrders')}</p>
                   <p className="text-2xl font-bold text-gray-800 mt-1">{orders.length}</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full h-12 w-12 flex items-center justify-center">
                   <ShoppingBag className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </motion.div>
          </div>
          
          {/* Charts Section */}
          <div ref={chartsRef} className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12 bg-white p-6 rounded-xl shadow-lg">
             <div>
                <h3 className="text-lg font-bold text-gray-700 mb-6 text-center">Financial Overview</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip formatter={(value) => formatCurrency(value)} />
                            <Bar dataKey="value" fill="#16a34a">
                              {revenueData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === 2 ? '#ef4444' : '#16a34a'} />
                              ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
             </div>
             <div>
                <h3 className="text-lg font-bold text-gray-700 mb-6 text-center">Product Categories</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={categoryData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
             </div>
          </div>

          <Tabs defaultValue="products" className="space-y-6">
            <TabsList className="bg-white w-full sm:w-auto p-1 overflow-x-auto flex-nowrap rounded-lg shadow-sm border border-gray-100">
              <TabsTrigger value="products" className="flex-1 sm:flex-none px-6">{t('manageProducts')}</TabsTrigger>
              <TabsTrigger value="orders" className="flex-1 sm:flex-none px-6">{t('orders')}</TabsTrigger>
              <TabsTrigger value="daily-report" className="flex-1 sm:flex-none px-6">Daily Log</TabsTrigger>
            </TabsList>
            
            <TabsContent value="products" className="space-y-4">
              <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
                <h2 className="text-xl font-bold text-gray-800">{t('manageProducts')}</h2>
                <Button onClick={() => setShowAddProduct(!showAddProduct)} className="bg-green-600 hover:bg-green-700 text-white">
                  <Plus className="w-4 h-4 mr-2" /> {t('addProduct')}
                </Button>
              </div>
              
              {showAddProduct && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">{t('addProduct')}</h3>
                  <form onSubmit={handleAddProduct} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('productName')}</label>
                        <input
                          type="text"
                          value={newProduct.name}
                          onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-gray-800"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('category')}</label>
                        <select
                          value={newProduct.category}
                          onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-gray-800"
                        >
                          <option value="liquids">{t('liquids')}</option>
                          <option value="fertilizers">{t('fertilizers')}</option>
                          <option value="tools">{t('tools')}</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('price')} (₹)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={newProduct.price}
                          onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-gray-800"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('image')}</label>
                        <div className="flex items-center gap-4">
                           <div className="relative flex-1">
                             <input 
                               type="file" 
                               accept="image/*"
                               onChange={handleImageChange}
                               className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                             />
                             <div className="w-full px-4 py-2 border border-gray-300 border-dashed rounded-lg bg-gray-50 text-gray-600 flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors">
                               <Upload className="w-4 h-4" />
                               {newProduct.image ? t('uploadSuccess') : t('uploadImage')}
                             </div>
                           </div>
                           {newProduct.image && (
                             <img src={newProduct.image} alt="Preview" className="w-10 h-10 object-cover rounded-lg border" />
                           )}
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('description')}</label>
                      <textarea
                        value={newProduct.description}
                        onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                        required
                        rows="3"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none text-gray-800"
                      />
                    </div>
                    
                    <div className="flex gap-4 pt-2">
                      <Button type="submit" className="bg-green-600 hover:bg-green-700 text-white">{t('addProduct')}</Button>
                      <Button type="button" onClick={() => setShowAddProduct(false)} variant="outline">Cancel</Button>
                    </div>
                  </form>
                </motion.div>
              )}
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col group hover:shadow-xl transition-all"
                  >
                    <div className="h-48 bg-gray-200 overflow-hidden relative">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="text-lg font-bold text-gray-800 mb-1">{product.name}</h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                      <div className="mt-auto flex items-center justify-between">
                        <span className="text-lg font-bold text-green-600">{formatCurrency(product.price)}</span>
                        <Button
                          onClick={() => handleDeleteProduct(product.id)}
                          variant="ghost"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 h-auto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="orders" className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800 mb-4 bg-white p-4 rounded-xl shadow-sm">{t('orders')}</h2>
              {orders.length === 0 ? (
                <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                  <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No orders yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order, index) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500"
                    >
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <h3 className="text-lg font-bold text-gray-800 mb-3">{t('customerInfo')}</h3>
                          <div className="space-y-2 text-sm">
                            <p className="text-gray-700"><strong>Name:</strong> {order.customerName}</p>
                            <p className="text-gray-700"><strong>Email:</strong> {order.customerEmail}</p>
                            <p className="text-gray-700"><strong>Address:</strong> {order.customerAddress}</p>
                            <p className="text-gray-700"><strong>Date:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-800 mb-3">{t('orderDetails')}</h3>
                          <div className="space-y-2 text-sm mb-3">
                            {order.items.map(item => (
                              <div key={item.id} className="flex justify-between text-gray-700">
                                <span>{item.name} × {item.quantity}</span>
                                <span>{formatCurrency(item.price * item.quantity)}</span>
                              </div>
                            ))}
                          </div>
                          <div className="border-t pt-3">
                            <div className="flex justify-between">
                              <span className="font-bold text-gray-800">{t('total')}:</span>
                              <span className="font-bold text-green-600 text-xl">{formatCurrency(order.total)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="daily-report" className="space-y-4">
               <h2 className="text-xl font-bold text-gray-800 mb-4 bg-white p-4 rounded-xl shadow-sm">Items Added Today</h2>
               {getItemsAddedToday().length === 0 ? (
                 <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                    <p className="text-gray-600">No items added today.</p>
                 </div>
               ) : (
                 <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <table className="w-full text-left">
                       <thead className="bg-gray-50 text-gray-600 font-semibold border-b">
                         <tr>
                           <th className="p-4">Product Name</th>
                           <th className="p-4">Category</th>
                           <th className="p-4">Price</th>
                         </tr>
                       </thead>
                       <tbody className="divide-y divide-gray-100">
                         {getItemsAddedToday().map(item => (
                           <tr key={item.id} className="hover:bg-gray-50">
                             <td className="p-4 text-gray-800 font-medium">{item.name}</td>
                             <td className="p-4 text-gray-600 capitalize">{item.category}</td>
                             <td className="p-4 text-green-600 font-bold">{formatCurrency(item.price)}</td>
                           </tr>
                         ))}
                       </tbody>
                    </table>
                 </div>
               )}
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;