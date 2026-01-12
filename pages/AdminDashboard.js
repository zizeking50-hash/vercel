import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { 
    LayoutDashboard, FileText, Settings, LogOut, Users,
    DollarSign, Clock, CheckCircle2, XCircle, AlertCircle,
    TrendingUp, Eye, Menu, X, Receipt
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from 'framer-motion';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loanRequests, setLoanRequests] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        totalAmount: 0
    });
    const [isLoading, setIsLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        checkAdminAccess();
    }, []);

    const checkAdminAccess = async () => {
        try {
            const isAuth = await base44.auth.isAuthenticated();
            if (!isAuth) {
                navigate(createPageUrl('AdminLogin'));
                return;
            }

            const userData = await base44.auth.me();
            if (userData.role !== 'admin') {
                navigate(createPageUrl('ClientArea'));
                return;
            }

            setUser(userData);
            await loadData();
        } catch (error) {
            navigate(createPageUrl('AdminLogin'));
        }
        setIsLoading(false);
    };

    const loadData = async () => {
        try {
            const requests = await base44.entities.LoanRequest.list('-created_date', 100);
            setLoanRequests(requests);

            const total = requests.length;
            const pending = requests.filter(r => ['pending', 'documents_sent', 'under_review'].includes(r.status)).length;
            const approved = requests.filter(r => ['approved', 'deposit_pending', 'deposit_paid', 'completed'].includes(r.status)).length;
            const rejected = requests.filter(r => r.status === 'rejected').length;
            const totalAmount = requests.reduce((sum, r) => sum + (r.loan_amount || 0), 0);

            setStats({ total, pending, approved, rejected, totalAmount });
        } catch (error) {
            console.error('Error loading data:', error);
        }
    };

    const handleLogout = () => {
        base44.auth.logout();
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value || 0);
    };

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', page: 'AdminDashboard', active: true },
        { icon: FileText, label: 'Solicitações', page: 'AdminRequests' },
        { icon: Receipt, label: 'Parcelas', page: 'AdminInstallments' },
        { icon: Settings, label: 'Configurações', page: 'AdminSettings' },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
            <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300`}>
                <div className="p-6 border-b border-slate-700">
                    <h1 className="text-xl font-bold text-white">CredPix Admin</h1>
                </div>
                
                <nav className="p-4 space-y-2">
                    {menuItems.map((item) => (
                        <Link
                            key={item.page}
                            to={createPageUrl(item.page)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                                item.active 
                                    ? 'bg-emerald-500 text-white' 
                                    : 'text-slate-300 hover:bg-slate-800'
                            }`}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700">
                    <Button 
                        variant="ghost" 
                        className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800"
                        onClick={handleLogout}
                    >
                        <LogOut className="w-5 h-5 mr-3" />
                        Sair
                    </Button>
                </div>
            </aside>

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <main className="flex-1 min-h-screen">
                {/* Header */}
                <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button 
                            className="lg:hidden"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                        >
                            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                        <h2 className="text-xl font-semibold text-slate-800">Dashboard</h2>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-500">{user?.email}</span>
                        <Badge className="bg-emerald-100 text-emerald-800">Admin</Badge>
                    </div>
                </header>

                <div className="p-6">
                    {/* Stats Cards */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0 }}
                        >
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-500">Total de Solicitações</p>
                                            <p className="text-3xl font-bold text-slate-800">{stats.total}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                            <FileText className="w-6 h-6 text-blue-600" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-500">Pendentes</p>
                                            <p className="text-3xl font-bold text-amber-600">{stats.pending}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                                            <Clock className="w-6 h-6 text-amber-600" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-500">Aprovados</p>
                                            <p className="text-3xl font-bold text-emerald-600">{stats.approved}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                                            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-500">Volume Total</p>
                                            <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.totalAmount)}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                            <DollarSign className="w-6 h-6 text-purple-600" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>

                    {/* Recent Requests */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Solicitações Recentes</CardTitle>
                            <Link to={createPageUrl('AdminRequests')}>
                                <Button variant="outline" size="sm">
                                    Ver Todas
                                </Button>
                            </Link>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Cliente</th>
                                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Valor</th>
                                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
                                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Data</th>
                                            <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Ação</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loanRequests.slice(0, 5).map((request) => (
                                            <tr key={request.id} className="border-b hover:bg-gray-50">
                                                <td className="py-3 px-4">
                                                    <div>
                                                        <p className="font-medium text-slate-800">{request.full_name}</p>
                                                        <p className="text-sm text-gray-500">{request.cpf}</p>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 font-medium">{formatCurrency(request.loan_amount)}</td>
                                                <td className="py-3 px-4">
                                                    <Badge className={
                                                        ['approved', 'deposit_paid', 'completed'].includes(request.status) 
                                                            ? 'bg-green-100 text-green-800' 
                                                            : request.status === 'rejected' 
                                                                ? 'bg-red-100 text-red-800'
                                                                : 'bg-yellow-100 text-yellow-800'
                                                    }>
                                                        {request.status}
                                                    </Badge>
                                                </td>
                                                <td className="py-3 px-4 text-gray-500">
                                                    {new Date(request.created_date).toLocaleDateString('pt-BR')}
                                                </td>
                                                <td className="py-3 px-4 text-right">
                                                    <Link to={createPageUrl('AdminRequestDetail') + '?id=' + request.id}>
                                                        <Button variant="ghost" size="sm">
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}