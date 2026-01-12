import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { 
    LayoutDashboard, FileText, Settings, LogOut, Receipt,
    Search, Filter, Calendar, AlertCircle, CheckCircle2, Clock,
    Menu, X, ChevronRight, DollarSign, Bell, Mail
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from 'sonner';
import { format, differenceInDays, addDays, isPast, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const STATUS_CONFIG = {
    pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    paid: { label: 'Pago', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
    overdue: { label: 'Vencido', color: 'bg-red-100 text-red-800', icon: AlertCircle },
    cancelled: { label: 'Cancelado', color: 'bg-gray-100 text-gray-800', icon: X }
};

export default function AdminInstallments() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [installments, setInstallments] = useState([]);
    const [loanRequests, setLoanRequests] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [activeTab, setActiveTab] = useState('all');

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
            const [installmentsData, requestsData] = await Promise.all([
                base44.entities.Installment.list('-due_date', 500),
                base44.entities.LoanRequest.list('-created_date', 500)
            ]);
            
            // Update overdue status
            const today = new Date();
            const updatedInstallments = installmentsData.map(inst => {
                if (inst.status === 'pending' && isPast(new Date(inst.due_date)) && !isToday(new Date(inst.due_date))) {
                    return { ...inst, status: 'overdue' };
                }
                return inst;
            });
            
            setInstallments(updatedInstallments);
            
            const requestsMap = {};
            requestsData.forEach(req => {
                requestsMap[req.id] = req;
            });
            setLoanRequests(requestsMap);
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

    const getFilteredInstallments = () => {
        let filtered = [...installments];
        
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(inst => {
                const request = loanRequests[inst.loan_request_id];
                return request?.full_name?.toLowerCase().includes(term) ||
                       request?.cpf?.includes(term);
            });
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter(inst => inst.status === statusFilter);
        }

        switch (activeTab) {
            case 'overdue':
                filtered = filtered.filter(inst => inst.status === 'overdue');
                break;
            case 'upcoming':
                const nextWeek = addDays(new Date(), 7);
                filtered = filtered.filter(inst => {
                    const dueDate = new Date(inst.due_date);
                    return inst.status === 'pending' && dueDate <= nextWeek && dueDate >= new Date();
                });
                break;
            case 'paid':
                filtered = filtered.filter(inst => inst.status === 'paid');
                break;
        }

        return filtered.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    };

    const stats = {
        total: installments.length,
        pending: installments.filter(i => i.status === 'pending').length,
        overdue: installments.filter(i => i.status === 'overdue').length,
        paid: installments.filter(i => i.status === 'paid').length,
        totalPending: installments.filter(i => ['pending', 'overdue'].includes(i.status))
            .reduce((sum, i) => sum + (i.amount || 0), 0),
        totalReceived: installments.filter(i => i.status === 'paid')
            .reduce((sum, i) => sum + (i.paid_amount || i.amount || 0), 0)
    };

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', page: 'AdminDashboard' },
        { icon: FileText, label: 'Solicitações', page: 'AdminRequests' },
        { icon: Receipt, label: 'Parcelas', page: 'AdminInstallments', active: true },
        { icon: Settings, label: 'Configurações', page: 'AdminSettings' },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    const filteredInstallments = getFilteredInstallments();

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

            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            {/* Main Content */}
            <main className="flex-1 min-h-screen">
                <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button className="lg:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
                            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                        <h2 className="text-xl font-semibold text-slate-800">Gestão de Parcelas</h2>
                    </div>
                </header>

                <div className="p-6">
                    {/* Stats */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Pendentes</p>
                                        <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
                                    </div>
                                    <Clock className="w-8 h-8 text-amber-200" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Vencidas</p>
                                        <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
                                    </div>
                                    <AlertCircle className="w-8 h-8 text-red-200" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">A Receber</p>
                                        <p className="text-xl font-bold text-slate-800">{formatCurrency(stats.totalPending)}</p>
                                    </div>
                                    <DollarSign className="w-8 h-8 text-slate-200" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Recebido</p>
                                        <p className="text-xl font-bold text-emerald-600">{formatCurrency(stats.totalReceived)}</p>
                                    </div>
                                    <CheckCircle2 className="w-8 h-8 text-emerald-200" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Tabs and Filters */}
                    <Card className="mb-6">
                        <CardContent className="p-4">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
                                <TabsList>
                                    <TabsTrigger value="all">Todas</TabsTrigger>
                                    <TabsTrigger value="overdue" className="text-red-600">
                                        Vencidas ({stats.overdue})
                                    </TabsTrigger>
                                    <TabsTrigger value="upcoming">Próximas</TabsTrigger>
                                    <TabsTrigger value="paid">Pagas</TabsTrigger>
                                </TabsList>
                            </Tabs>
                            
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <Input
                                        placeholder="Buscar por nome ou CPF..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-full md:w-48">
                                        <Filter className="w-4 h-4 mr-2" />
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todos</SelectItem>
                                        <SelectItem value="pending">Pendente</SelectItem>
                                        <SelectItem value="paid">Pago</SelectItem>
                                        <SelectItem value="overdue">Vencido</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Installments Table */}
                    <Card>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Cliente</th>
                                            <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Parcela</th>
                                            <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Valor</th>
                                            <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Vencimento</th>
                                            <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Status</th>
                                            <th className="text-right py-4 px-4 text-sm font-medium text-gray-500">Ação</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredInstallments.map((inst) => {
                                            const request = loanRequests[inst.loan_request_id];
                                            const statusConfig = STATUS_CONFIG[inst.status] || STATUS_CONFIG.pending;
                                            const dueDate = new Date(inst.due_date);
                                            const daysUntilDue = differenceInDays(dueDate, new Date());
                                            
                                            return (
                                                <tr key={inst.id} className="border-b hover:bg-gray-50">
                                                    <td className="py-4 px-4">
                                                        <div>
                                                            <p className="font-medium text-slate-800">{request?.full_name || 'N/A'}</p>
                                                            <p className="text-sm text-gray-500">{request?.cpf}</p>
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-4">
                                                        <span className="font-medium">{inst.installment_number}ª</span>
                                                    </td>
                                                    <td className="py-4 px-4 font-medium">{formatCurrency(inst.amount)}</td>
                                                    <td className="py-4 px-4">
                                                        <div>
                                                            <p className="text-sm">{format(dueDate, 'dd/MM/yyyy')}</p>
                                                            {inst.status === 'pending' && daysUntilDue <= 7 && daysUntilDue >= 0 && (
                                                                <p className="text-xs text-amber-600">Vence em {daysUntilDue} dias</p>
                                                            )}
                                                            {inst.status === 'overdue' && (
                                                                <p className="text-xs text-red-600">{Math.abs(daysUntilDue)} dias em atraso</p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-4">
                                                        <Badge className={statusConfig.color}>
                                                            {statusConfig.label}
                                                        </Badge>
                                                    </td>
                                                    <td className="py-4 px-4 text-right">
                                                        <Link to={createPageUrl('AdminInstallmentDetail') + '?id=' + inst.id}>
                                                            <Button variant="ghost" size="sm">
                                                                <ChevronRight className="w-4 h-4" />
                                                            </Button>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {filteredInstallments.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="py-12 text-center text-gray-500">
                                                    Nenhuma parcela encontrada
                                                </td>
                                            </tr>
                                        )}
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