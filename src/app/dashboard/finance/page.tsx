'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProtectedRoute from '@/components/ProtectedRoute';
import {
  Plus,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Search,
  Edit,
  Trash2,
  Receipt,
  CreditCard,
  Wallet,
  PieChart,
  BarChart3,
  MoreHorizontal,
  Loader2,
  AlertCircle,
  PiggyBank,
  Target
} from 'lucide-react';
import {
  AreaChart,
  Area,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useFinances, useDebts, useReceivables } from '@/lib/hooks/useSupabase';
import { useAuth } from '@/components/AuthProvider';

const monthlyData = [
  { month: 'Jan', income: 7500, expenses: 1630 },
  { month: 'Feb', income: 6200, expenses: 1890 },
  { month: 'Mar', income: 8100, expenses: 2100 },
  { month: 'Apr', income: 5900, expenses: 1750 },
  { month: 'May', income: 9200, expenses: 2300 },
  { month: 'Jun', income: 7800, expenses: 1950 }
];

const categoryData = [
  { name: 'Office', value: 1200, color: '#6B7280' },
  { name: 'Software', value: 350, color: '#9CA3AF' },
  { name: 'Utilities', value: 80, color: '#D1D5DB' },
  { name: 'Marketing', value: 450, color: '#4B5563' }
];

const categories = [
  'Office',
  'Software',
  'Utilities',
  'Marketing',
  'Travel',
  'Equipment',
  'Consulting',
  'Projects',
  'Other'
];

interface FinanceFormData {
  type: 'income' | 'expense';
  amount: string;
  description: string;
  category: string;
  date: string;
}

interface DebtFormData {
  creditor_name: string;
  description: string;
  total_amount: string;
  interest_rate: string;
  due_date: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  notes: string;
}

interface ReceivableFormData {
  debtor_name: string;
  description: string;
  total_amount: string;
  interest_rate: string;
  due_date: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  notes: string;
}

export default function FinancePage() {
  return (
    <ProtectedRoute requiredPage="finance">
      <FinanceContent />
    </ProtectedRoute>
  );
}

function FinanceContent() {
  const { user } = useAuth();
  const { 
    finances, 
    loading, 
    error: hookError,
    createFinance, 
    updateFinance, 
    deleteFinance 
  } = useFinances();
  
  const { 
    debts, 
    loading: debtsLoading,
    createDebt,
    updateDebt,
    deleteDebt,
  } = useDebts();
  
  const { 
    receivables, 
    loading: receivablesLoading,
    createReceivable,
    updateReceivable,
    deleteReceivable,
    receivePayment
  } = useReceivables();
  
  const [showForm, setShowForm] = useState(false);
  const [editingFinance, setEditingFinance] = useState<any>(null);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<FinanceFormData>({
    type: 'expense',
    amount: '',
    description: '',
    category: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Estados para el formulario de deudas
  const [showDebtForm, setShowDebtForm] = useState(false);
  const [editingDebt, setEditingDebt] = useState<any>(null);
  const [isSubmittingDebt, setIsSubmittingDebt] = useState(false);
  const [debtError, setDebtError] = useState('');
  const [debtFormData, setDebtFormData] = useState<DebtFormData>({
    creditor_name: '',
    description: '',
    total_amount: '',
    interest_rate: '0',
    due_date: '',
    priority: 'medium',
    category: '',
    notes: ''
  });

  // Estados para el formulario de receivables
  const [showReceivableForm, setShowReceivableForm] = useState(false);
  const [editingReceivable, setEditingReceivable] = useState<any>(null);
  const [isSubmittingReceivable, setIsSubmittingReceivable] = useState(false);
  const [receivableError, setReceivableError] = useState('');
  const [receivableFormData, setReceivableFormData] = useState<ReceivableFormData>({
    debtor_name: '',
    description: '',
    total_amount: '',
    interest_rate: '0',
    due_date: '',
    priority: 'medium',
    category: '',
    notes: ''
  });

  // Estados para el modal de Record Payment
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedReceivable, setSelectedReceivable] = useState<any>(null);
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentData, setPaymentData] = useState({
    amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'bank_transfer',
    notes: ''
  });

  // Calcular estadísticas
  const totalIncome = finances
    .filter(f => f.type === 'income')
    .reduce((sum, f) => sum + f.amount, 0);

  const totalExpenses = finances
    .filter(f => f.type === 'expense')
    .reduce((sum, f) => sum + f.amount, 0);

  // Calcular deudas pendientes
  const totalDebts = debts
    .filter(d => d.status !== 'paid')
    .reduce((sum, d) => sum + (d.remaining_amount || 0), 0);

  // Calcular receivables pendientes
  const totalReceivables = receivables
    .filter(r => r.status !== 'received')
    .reduce((sum, r) => sum + (r.remaining_amount || 0), 0);

  const netProfitWithoutDebts = totalIncome - totalExpenses;
  const netProfitWithDebts = netProfitWithoutDebts - totalDebts;
  const netProfitWithAll = netProfitWithDebts + totalReceivables;
  
  // Calcular ahorros (50% del net profit)
  const totalSavings = netProfitWithAll > 0 ? netProfitWithAll * 0.5 : 0;

  // Generar datos dinámicos para gráficas
  const monthlyChartData = useMemo(() => {
    if (!finances.length) return monthlyData; // Fallback a datos estáticos si no hay datos reales
    
    // Agrupar transacciones por mes
    const monthlyStats: Record<string, { income: number; expenses: number }> = {};
    
    finances.forEach(finance => {
      const date = new Date(finance.date);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
      
      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = { income: 0, expenses: 0 };
      }
      
      if (finance.type === 'income') {
        monthlyStats[monthKey].income += finance.amount;
      } else {
        monthlyStats[monthKey].expenses += finance.amount;
      }
    });
    
    // Convertir a formato de gráfica
    return Object.entries(monthlyStats).map(([month, data]) => ({
      month,
      income: data.income,
      expenses: data.expenses
    }));
  }, [finances]);

  const categoryChartData = useMemo(() => {
    if (!finances.length) return categoryData; // Fallback a datos estáticos
    
    // Agrupar gastos por categoría
    const categoryStats: Record<string, number> = {};
    
    finances
      .filter(f => f.type === 'expense')
      .forEach(finance => {
        const category = finance.category || 'Other';
        categoryStats[category] = (categoryStats[category] || 0) + finance.amount;
      });
    
    // Colores para las categorías
    const colors = ['#6B7280', '#9CA3AF', '#D1D5DB', '#4B5563', '#374151', '#1F2937', '#111827'];
    
    return Object.entries(categoryStats)
      .map(([name, value], index) => ({
        name,
        value,
        color: colors[index % colors.length]
      }))
      .sort((a, b) => b.value - a.value) // Ordenar por valor descendente
      .slice(0, 7); // Mostrar solo las 7 categorías principales
  }, [finances]);

  // Filtrar finanzas
  const filteredFinances = finances.filter(finance => {
    const matchesType = filterType === 'all' || finance.type === filterType;
    const matchesSearch = finance.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         finance.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    setError('');
    
    try {
      const financeData = {
        type: formData.type as 'income' | 'expense',
        amount: parseFloat(formData.amount),
        description: formData.description,
        category: formData.category,
        date: formData.date,
        user_id: user.id,
        project_id: null,
        client_id: null
      };

      if (editingFinance) {
        const { error } = await updateFinance(editingFinance.id, financeData);
        if (error) {
          setError(error.message);
          return;
        }
        setEditingFinance(null);
      } else {
        const { error } = await createFinance(financeData);
        if (error) {
          setError(error.message);
          return;
        }
      }

      // Reset form
      setFormData({
        type: 'expense',
        amount: '',
        description: '',
        category: '',
        date: new Date().toISOString().split('T')[0]
      });
      setShowForm(false);
    } catch  {
      setError('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (finance: any) => {
    setEditingFinance(finance);
    setFormData({
      type: finance.type,
      amount: finance.amount.toString(),
      description: finance.description,
      category: finance.category,
      date: finance.date
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this transaction?')) return;
    
    try {
      const { error } = await deleteFinance(id);
      if (error) {
        setError(error.message);
      }
    } catch  {
      setError('Failed to delete transaction');
    }
  };

  // Funciones para manejo de deudas
  const handleDebtSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmittingDebt(true);
    setDebtError('');
    
    try {
      const debtData = {
        creditor_name: debtFormData.creditor_name,
        description: debtFormData.description,
        total_amount: parseFloat(debtFormData.total_amount),
        interest_rate: parseFloat(debtFormData.interest_rate),
        due_date: debtFormData.due_date || null,
        priority: debtFormData.priority,
        category: debtFormData.category || null,
        notes: debtFormData.notes || null,
        user_id: user.id,
        client_id: null,
        project_id: null
      };

      if (editingDebt) {
        const { error } = await updateDebt(editingDebt.id, debtData);
        if (error) {
          setDebtError(error.message);
          return;
        }
        setEditingDebt(null);
      } else {
        const { error } = await createDebt(debtData);
        if (error) {
          setDebtError(error.message);
          return;
        }
      }

      // Reset form
      setDebtFormData({
        creditor_name: '',
        description: '',
        total_amount: '',
        interest_rate: '0',
        due_date: '',
        priority: 'medium',
        category: '',
        notes: ''
      });
      setShowDebtForm(false);
    } catch {
      setDebtError('An unexpected error occurred');
    } finally {
      setIsSubmittingDebt(false);
    }
  };

  const handleDebtEdit = (debt: any) => {
    setEditingDebt(debt);
    setDebtFormData({
      creditor_name: debt.creditor_name,
      description: debt.description,
      total_amount: debt.total_amount.toString(),
      interest_rate: debt.interest_rate?.toString() || '0',
      due_date: debt.due_date || '',
      priority: debt.priority || 'medium',
      category: debt.category || '',
      notes: debt.notes || ''
    });
    setShowDebtForm(true);
  };

  const handleDebtDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this debt?')) return;
    
    try {
      const { error } = await deleteDebt(id);
      if (error) {
        setDebtError(error.message);
      }
    } catch  {
      setDebtError('Failed to delete debt');
    }
  };

  // Funciones para manejo de receivables
  const handleReceivableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmittingReceivable(true);
    setReceivableError('');
    
    try {
      const receivableData = {
        debtor_name: receivableFormData.debtor_name,
        description: receivableFormData.description,
        total_amount: parseFloat(receivableFormData.total_amount),
        interest_rate: parseFloat(receivableFormData.interest_rate),
        due_date: receivableFormData.due_date || null,
        priority: receivableFormData.priority,
        category: receivableFormData.category || null,
        notes: receivableFormData.notes || null,
        user_id: user.id,
        client_id: null,
        project_id: null
      };

      if (editingReceivable) {
        const { error } = await updateReceivable(editingReceivable.id, receivableData);
        if (error) {
          setReceivableError(error.message);
          return;
        }
        setEditingReceivable(null);
      } else {
        const { error } = await createReceivable(receivableData);
        if (error) {
          setReceivableError(error.message);
          return;
        }
      }

      // Reset form
      setReceivableFormData({
        debtor_name: '',
        description: '',
        total_amount: '',
        interest_rate: '0',
        due_date: '',
        priority: 'medium',
        category: '',
        notes: ''
      });
      setShowReceivableForm(false);
    } catch  {
      setReceivableError('An unexpected error occurred');
    } finally {
      setIsSubmittingReceivable(false);
    }
  };

  const handleReceivableEdit = (receivable: any) => {
    setEditingReceivable(receivable);
    setReceivableFormData({
      debtor_name: receivable.debtor_name,
      description: receivable.description,
      total_amount: receivable.total_amount.toString(),
      interest_rate: receivable.interest_rate?.toString() || '0',
      due_date: receivable.due_date || '',
      priority: receivable.priority || 'medium',
      category: receivable.category || '',
      notes: receivable.notes || ''
    });
    setShowReceivableForm(true);
  };

  const handleReceivableDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this receivable?')) return;
    
    try {
      const { error } = await deleteReceivable(id);
      if (error) {
        setReceivableError(error.message);
      }
    } catch {
      setReceivableError('Failed to delete receivable');
    }
  };

  // Funciones para Record Payment
  const handleRecordPayment = (receivable: any) => {
    setSelectedReceivable(receivable);
    setPaymentData({
      amount: receivable.remaining_amount?.toString() || receivable.total_amount?.toString() || '',
      payment_date: new Date().toISOString().split('T')[0],
      payment_method: 'bank_transfer',
      notes: ''
    });
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedReceivable) return;
    
    setIsSubmittingPayment(true);
    setPaymentError('');
    
    try {
      const paymentAmount = parseFloat(paymentData.amount);
      
      // 1. Registrar el pago del receivable
      const { error: paymentError } = await receivePayment(
        selectedReceivable.id,
        paymentAmount,
        paymentData.payment_date,
        paymentData.payment_method,
        paymentData.notes,
        user.id
      );

      if (paymentError) {
        setPaymentError(paymentError.message);
        return;
      }

      // 2. Crear automáticamente una transacción de ingreso
      const incomeData = {
        type: 'income' as const,
        amount: paymentAmount,
        description: `Payment received from ${selectedReceivable.debtor_name} - ${selectedReceivable.description}`,
        category: 'Receivable Payment',
        date: paymentData.payment_date,
        user_id: user.id,
        project_id: selectedReceivable.project_id || null,
        client_id: selectedReceivable.client_id || null
      };

      const { error: incomeError } = await createFinance(incomeData);
      
      if (incomeError) {
        console.error('Error creating income transaction:', incomeError);
        // No fallar completamente si el pago se registró pero la transacción no
        setPaymentError('Payment recorded but failed to create income transaction. Please add it manually.');
      }

      // Reset form and close modal
      setPaymentData({
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'bank_transfer',
        notes: ''
      });
      setSelectedReceivable(null);
      setShowPaymentModal(false);
    } catch  {
      setPaymentError('An unexpected error occurred');
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl flex flex-col items-center space-y-4"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <Loader2 className="w-8 h-8 text-gray-600" />
          </motion.div>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Loading finances...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Message */}
      {(error || hookError) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-center space-x-3"
        >
          <AlertCircle className="w-5 h-5 text-red-500" />
          <div className="flex-1">
            <span className="text-red-700 dark:text-red-300">
              {error || hookError}
            </span>
            {hookError && (
              <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                Make sure the finances table exists in your Supabase database.
              </div>
            )}
          </div>
          <button
            onClick={() => setError('')}
            className="ml-auto text-red-500 hover:text-red-700 transition-colors"
          >
            ×
          </button>
        </motion.div>
      )}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Finance</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Manage your income and expenses</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(true)}
          className="mt-4 sm:mt-0 px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-200 shadow-lg flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Transaction</span>
        </motion.button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Income</p>
              <p className="text-3xl font-bold text-green-600 mt-2">${totalIncome.toLocaleString()}</p>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                <span className="text-sm font-medium text-green-600">+12.5%</span>
                <span className="text-sm text-gray-500 ml-1">vs last month</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/20">
              <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Expenses</p>
              <p className="text-3xl font-bold text-red-600 mt-2">${totalExpenses.toLocaleString()}</p>
              <div className="flex items-center mt-2">
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                <span className="text-sm font-medium text-red-600">+8.2%</span>
                <span className="text-sm text-gray-500 ml-1">vs last month</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/20">
              <Receipt className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Debts</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">${totalDebts.toLocaleString()}</p>
              <div className="flex items-center mt-2">
                <TrendingDown className="w-4 h-4 text-orange-500 mr-1" />
                <span className="text-sm font-medium text-orange-600">
                  {debts.filter(d => d.status === 'overdue').length} overdue
                </span>
                <span className="text-sm text-gray-500 ml-1">debts</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/20">
              <CreditCard className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Receivables</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">${totalReceivables.toLocaleString()}</p>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-blue-500 mr-1" />
                <span className="text-sm font-medium text-blue-600">
                  {receivables.filter(r => r.status === 'overdue').length} overdue
                </span>
                <span className="text-sm text-gray-500 ml-1">receivables</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/20">
              <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Net Profit (complete)</p>
              <p className={`text-3xl font-bold mt-2 ${netProfitWithAll >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${netProfitWithAll.toLocaleString()}
              </p>
              <div className="flex items-center mt-2">
                {netProfitWithAll >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                )}
                <span className={`text-sm font-medium ${netProfitWithAll >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {netProfitWithAll >= 0 ? '+' : ''}15.3%
                </span>
                <span className="text-sm text-gray-500 ml-1">with receivables</span>
              </div>
            </div>
            <div className={`p-3 rounded-xl ${netProfitWithAll >= 0 ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'}`}>
              <Wallet className={`w-6 h-6 ${netProfitWithAll >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Savings</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">${totalSavings.toLocaleString()}</p>
              <div className="flex items-center mt-2">
                <Target className="w-4 h-4 text-purple-500 mr-1" />
                <span className="text-sm font-medium text-purple-600">50%</span>
                <span className="text-sm text-gray-500 ml-1">of net profit</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/20">
              <PiggyBank className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Monthly Trend</h3>
              <p className="text-gray-600 dark:text-gray-400">Income vs Expenses</p>
            </div>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-500" />
            </button>
          </div>
{monthlyChartData.length === 0 ? (
            <div className="text-center py-8">
              <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No transaction data</h3>
              <p className="text-gray-500 dark:text-gray-400">
                Add some transactions to see the monthly trend.
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyChartData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#F9FAFB', 
                    border: '1px solid #E5E7EB', 
                    borderRadius: '8px' 
                  }} 
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorIncome)"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#EF4444"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorExpenses)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Expense Categories */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Expense Categories</h3>
              <p className="text-gray-600 dark:text-gray-400">This month breakdown</p>
            </div>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <div className="flex items-center justify-center">
            {categoryChartData.length === 0 ? (
              <div className="text-center py-8">
                <PieChart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No expense data</h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Add some expenses to see the breakdown by category.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <RechartsPieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            {categoryChartData.map((item) => (
              <div key={item.name} className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2`} style={{ backgroundColor: item.color }}></div>
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{item.name}</span>
                  <p className="text-xs text-gray-500">${item.value.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Transactions Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
      >
        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 sm:mb-0">Recent Transactions</h3>
          
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-gray-500 focus:bg-white dark:focus:bg-gray-600 transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>

            {/* Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-gray-500 focus:bg-white dark:focus:bg-gray-600 transition-all duration-200 text-gray-900 dark:text-white"
            >
              <option value="all">All Transactions</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
          </div>
        </div>

        {/* Transactions List */}
        <div className="space-y-4">
          {filteredFinances.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {searchTerm || filterType !== 'all' ? 'No transactions found' : 'No transactions yet'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                {searchTerm || filterType !== 'all' 
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Start by adding your first income or expense transaction.'
                }
              </p>
              {!searchTerm && filterType === 'all' && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowForm(true)}
                  className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all duration-200 shadow-lg"
                >
                  Add Your First Transaction
                </motion.button>
              )}
            </motion.div>
          ) : (
            filteredFinances.map((finance, index) => (
            <motion.div
              key={finance.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-lg ${finance.type === 'income' ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'}`}>
                  {finance.type === 'income' ? (
                    <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{finance.description}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-sm text-gray-500 dark:text-gray-400">{finance.category}</span>
                    <span className="text-sm text-gray-400">•</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{finance.date}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`text-lg font-semibold ${finance.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                  {finance.type === 'income' ? '+' : '-'}${finance.amount.toLocaleString()}
                </span>
                <div className="flex items-center space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleEdit(finance)}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDelete(finance.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Debts Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.7 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Pending Debts</h3>
            <p className="text-gray-600 dark:text-gray-400">Outstanding debts that affect your net profit</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowDebtForm(true)}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Debt</span>
          </motion.button>
        </div>

        <div className="space-y-4">
          {debtsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-600"></div>
            </div>
          ) : debts.filter(d => d.status !== 'paid').length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No pending debts</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                Great! You don&apos;t have any outstanding debts.
              </p>
            </div>
          ) : (
            debts.filter(d => d.status !== 'paid').map((debt, index) => (
              <motion.div
                key={debt.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${
                    debt.status === 'overdue' ? 'bg-red-100 dark:bg-red-900/20' : 
                    debt.status === 'partial' ? 'bg-yellow-100 dark:bg-yellow-900/20' : 
                    'bg-orange-100 dark:bg-orange-900/20'
                  }`}>
                    <CreditCard className={`w-5 h-5 ${
                      debt.status === 'overdue' ? 'text-red-600 dark:text-red-400' : 
                      debt.status === 'partial' ? 'text-yellow-600 dark:text-yellow-400' : 
                      'text-orange-600 dark:text-orange-400'
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{debt.creditor_name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{debt.description}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        debt.status === 'overdue' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' : 
                        debt.status === 'partial' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300' : 
                        'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300'
                      }`}>
                        {debt.status}
                      </span>
                      {debt.due_date && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Due: {debt.due_date}
                          </span>
                        </>
                      )}
                      {debt.category && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{debt.category}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <span className="text-lg font-semibold text-orange-600">
                      ${debt.remaining_amount?.toLocaleString() || debt.total_amount?.toLocaleString()}
                    </span>
                    {debt.paid_amount > 0 && (
                      <p className="text-xs text-gray-500">
                        ${debt.paid_amount.toLocaleString()} paid of ${debt.total_amount.toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Make Payment"
                    >
                      <DollarSign className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDebtEdit(debt)}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDebtDelete(debt.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Receivables Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Pending Receivables</h3>
            <p className="text-gray-600 dark:text-gray-400">Money that others owe you</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowReceivableForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Receivable</span>
          </motion.button>
        </div>

        <div className="space-y-4">
          {receivablesLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : receivables.filter(r => r.status !== 'received').length === 0 ? (
            <div className="text-center py-8">
              <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No pending receivables</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                No one owes you money at the moment.
              </p>
            </div>
          ) : (
            receivables.filter(r => r.status !== 'received').map((receivable, index) => (
              <motion.div
                key={receivable.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 + index * 0.1 }}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${
                    receivable.status === 'overdue' ? 'bg-red-100 dark:bg-red-900/20' : 
                    receivable.status === 'partial' ? 'bg-yellow-100 dark:bg-yellow-900/20' : 
                    'bg-blue-100 dark:bg-blue-900/20'
                  }`}>
                    <DollarSign className={`w-5 h-5 ${
                      receivable.status === 'overdue' ? 'text-red-600 dark:text-red-400' : 
                      receivable.status === 'partial' ? 'text-yellow-600 dark:text-yellow-400' : 
                      'text-blue-600 dark:text-blue-400'
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{receivable.debtor_name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{receivable.description}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        receivable.status === 'overdue' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' : 
                        receivable.status === 'partial' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300' : 
                        'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                      }`}>
                        {receivable.status}
                      </span>
                      {receivable.due_date && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Due: {receivable.due_date}
                          </span>
                        </>
                      )}
                      {receivable.category && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{receivable.category}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <span className="text-lg font-semibold text-blue-600">
                      ${receivable.remaining_amount?.toLocaleString() || receivable.total_amount?.toLocaleString()}
                    </span>
                    {receivable.received_amount > 0 && (
                      <p className="text-xs text-gray-500">
                        ${receivable.received_amount.toLocaleString()} received of ${receivable.total_amount.toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleRecordPayment(receivable)}
                      className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                      title="Record Payment"
                    >
                      <DollarSign className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleReceivableEdit(receivable)}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleReceivableDelete(receivable.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Add/Edit Transaction Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => {
              setShowForm(false);
              setEditingFinance(null);
              setFormData({
                type: 'expense',
                amount: '',
                description: '',
                category: '',
                date: new Date().toISOString().split('T')[0]
              });
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                {editingFinance ? 'Edit Transaction' : 'Add New Transaction'}
              </h3>

              {/* Form Error */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex items-center space-x-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'income' })}
                      className={`p-3 rounded-lg text-sm font-medium transition-colors ${
                        formData.type === 'income'
                          ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      Income
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'expense' })}
                      className={`p-3 rounded-lg text-sm font-medium transition-colors ${
                        formData.type === 'expense'
                          ? 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      Expense
                    </button>
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Amount
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter description..."
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select category...</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                {/* Buttons */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setShowForm(false);
                      setEditingFinance(null);
                      setError('');
                      setFormData({
                        type: 'expense',
                        amount: '',
                        description: '',
                        category: '',
                        date: new Date().toISOString().split('T')[0]
                      });
                    }}
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{editingFinance ? 'Update' : 'Add'} Transaction</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Debt Modal */}
      <AnimatePresence>
        {showDebtForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => {
              setShowDebtForm(false);
              setEditingDebt(null);
              setDebtFormData({
                creditor_name: '',
                description: '',
                total_amount: '',
                interest_rate: '0',
                due_date: '',
                priority: 'medium',
                category: '',
                notes: ''
              });
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                {editingDebt ? 'Edit Debt' : 'Add New Debt'}
              </h3>

              {/* Form Error */}
              {debtError && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex items-center space-x-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-sm text-red-700 dark:text-red-300">{debtError}</span>
                </div>
              )}
              
              <form onSubmit={handleDebtSubmit} className="space-y-4">
                {/* Creditor Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Creditor Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={debtFormData.creditor_name}
                    onChange={(e) => setDebtFormData({ ...debtFormData, creditor_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter creditor name"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={debtFormData.description}
                    onChange={(e) => setDebtFormData({ ...debtFormData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter debt description"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Total Amount *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={debtFormData.total_amount}
                    onChange={(e) => setDebtFormData({ ...debtFormData, total_amount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="0.00"
                  />
                </div>

                {/* Interest Rate */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Interest Rate (% per year)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={debtFormData.interest_rate}
                    onChange={(e) => setDebtFormData({ ...debtFormData, interest_rate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="0.00"
                  />
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={debtFormData.due_date}
                    onChange={(e) => setDebtFormData({ ...debtFormData, due_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Priority
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['low', 'medium', 'high', 'urgent'].map((priority) => (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setDebtFormData({ ...debtFormData, priority: priority as 'low' | 'medium' | 'high' | 'urgent' })}
                        className={`p-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                          debtFormData.priority === priority
                            ? priority === 'urgent' ? 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300' :
                              priority === 'high' ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300' :
                              priority === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300' :
                              'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {priority}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={debtFormData.category}
                    onChange={(e) => setDebtFormData({ ...debtFormData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select category</option>
                    <option value="loan">Loan</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="supplier">Supplier</option>
                    <option value="tax">Tax</option>
                    <option value="rent">Rent</option>
                    <option value="utilities">Utilities</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={debtFormData.notes}
                    onChange={(e) => setDebtFormData({ ...debtFormData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    rows={3}
                    placeholder="Additional notes..."
                  />
                </div>

                {/* Buttons */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDebtForm(false);
                      setEditingDebt(null);
                      setDebtFormData({
                        creditor_name: '',
                        description: '',
                        total_amount: '',
                        interest_rate: '0',
                        due_date: '',
                        priority: 'medium',
                        category: '',
                        notes: ''
                      });
                    }}
                    className="flex-1 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingDebt}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-lg hover:from-orange-700 hover:to-orange-800 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isSubmittingDebt ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{editingDebt ? 'Update' : 'Add'} Debt</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Receivable Modal */}
      <AnimatePresence>
        {showReceivableForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => {
              setShowReceivableForm(false);
              setEditingReceivable(null);
              setReceivableFormData({
                debtor_name: '',
                description: '',
                total_amount: '',
                interest_rate: '0',
                due_date: '',
                priority: 'medium',
                category: '',
                notes: ''
              });
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                {editingReceivable ? 'Edit Receivable' : 'Add New Receivable'}
              </h3>

              {/* Form Error */}
              {receivableError && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex items-center space-x-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-sm text-red-700 dark:text-red-300">{receivableError}</span>
                </div>
              )}
              
              <form onSubmit={handleReceivableSubmit} className="space-y-4">
                {/* Debtor Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Debtor Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={receivableFormData.debtor_name}
                    onChange={(e) => setReceivableFormData({ ...receivableFormData, debtor_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter debtor name"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={receivableFormData.description}
                    onChange={(e) => setReceivableFormData({ ...receivableFormData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter receivable description"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Total Amount *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={receivableFormData.total_amount}
                    onChange={(e) => setReceivableFormData({ ...receivableFormData, total_amount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="0.00"
                  />
                </div>

                {/* Interest Rate */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Interest Rate (% per year)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={receivableFormData.interest_rate}
                    onChange={(e) => setReceivableFormData({ ...receivableFormData, interest_rate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="0.00"
                  />
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={receivableFormData.due_date}
                    onChange={(e) => setReceivableFormData({ ...receivableFormData, due_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Priority
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['low', 'medium', 'high', 'urgent'].map((priority) => (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setReceivableFormData({ ...receivableFormData, priority: priority as 'low' | 'medium' | 'high' | 'urgent' })}
                        className={`p-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                          receivableFormData.priority === priority
                            ? priority === 'urgent' ? 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300' :
                              priority === 'high' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' :
                              priority === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300' :
                              'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {priority}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={receivableFormData.category}
                    onChange={(e) => setReceivableFormData({ ...receivableFormData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select category</option>
                    <option value="invoice">Invoice</option>
                    <option value="loan">Loan</option>
                    <option value="service">Service</option>
                    <option value="product">Product</option>
                    <option value="freelance">Freelance</option>
                    <option value="commission">Commission</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={receivableFormData.notes}
                    onChange={(e) => setReceivableFormData({ ...receivableFormData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    rows={3}
                    placeholder="Additional notes..."
                  />
                </div>

                {/* Buttons */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowReceivableForm(false);
                      setEditingReceivable(null);
                      setReceivableFormData({
                        debtor_name: '',
                        description: '',
                        total_amount: '',
                        interest_rate: '0',
                        due_date: '',
                        priority: 'medium',
                        category: '',
                        notes: ''
                      });
                    }}
                    className="flex-1 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReceivable}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isSubmittingReceivable ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{editingReceivable ? 'Update' : 'Add'} Receivable</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Record Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && selectedReceivable && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => {
              setShowPaymentModal(false);
              setSelectedReceivable(null);
              setPaymentData({
                amount: '',
                payment_date: new Date().toISOString().split('T')[0],
                payment_method: 'bank_transfer',
                notes: ''
              });
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Record Payment Received
              </h3>

              <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  <strong>From:</strong> {selectedReceivable.debtor_name}
                </p>
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  <strong>For:</strong> {selectedReceivable.description}
                </p>
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  <strong>Remaining:</strong> ${selectedReceivable.remaining_amount?.toLocaleString() || selectedReceivable.total_amount?.toLocaleString()}
                </p>
              </div>

              {/* Form Error */}
              {paymentError && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex items-center space-x-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-sm text-red-700 dark:text-red-300">{paymentError}</span>
                </div>
              )}
              
              <form onSubmit={handlePaymentSubmit} className="space-y-4">
                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Payment Amount *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="0.00"
                    max={selectedReceivable.remaining_amount || selectedReceivable.total_amount}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Maximum: ${selectedReceivable.remaining_amount?.toLocaleString() || selectedReceivable.total_amount?.toLocaleString()}
                  </p>
                </div>

                {/* Payment Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Payment Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentData.payment_date}
                    onChange={(e) => setPaymentData({ ...paymentData, payment_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Payment Method
                  </label>
                  <select
                    value={paymentData.payment_method}
                    onChange={(e) => setPaymentData({ ...paymentData, payment_method: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cash">Cash</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="check">Check</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={paymentData.notes}
                    onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    rows={3}
                    placeholder="Additional notes about this payment..."
                  />
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                  <p className="text-sm text-green-800 dark:text-green-300">
                    ✅ This payment will automatically create an income transaction in your finances.
                  </p>
                </div>

                {/* Buttons */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentModal(false);
                      setSelectedReceivable(null);
                      setPaymentData({
                        amount: '',
                        payment_date: new Date().toISOString().split('T')[0],
                        payment_method: 'bank_transfer',
                        notes: ''
                      });
                    }}
                    className="flex-1 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingPayment}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isSubmittingPayment ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Recording...</span>
                      </>
                    ) : (
                      <span>Record Payment</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}