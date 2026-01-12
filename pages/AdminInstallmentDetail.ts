import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { 
    LayoutDashboard, FileText, Settings, LogOut, Receipt,
    ArrowLeft, CheckCircle2, XCircle, Clock, AlertCircle,
    Mail, Bell, Link as LinkIcon, Menu, X, Save, DollarSign,
    Calendar, CreditCard, FileCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from 'sonner';
import { format, differenceInDays } from 'date-fns';

const STATUS_CONFIG = {
    pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    paid: { label: 'Pago', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
    overdue: { label: 'Vencido', color: 'bg-red-100 text-red-800', icon: AlertCircle },
    cancelled: { label: 'Cancelado', color: 'bg-gray-100 text-gray-800', icon: X }
};

export default function AdminInstallmentDetail() {
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(window.location.search);
    const installmentId = urlParams.get('id');

    const [user, setUser] = useState(null);
    const [installment, setInstallment] = useState(null);
    const [loanRequest, setLoanRequest] = useState(null);
    const [allInstallments, setAllInstallments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showPaymentDialog, setShowPaymentDialog] = useState(false);
    const [showReminderDialog, setShowReminderDialog] = useState(false);
    const [paymentData, setPaymentData] = useState({
        paid_amount: 0,
        payment_method: 'pix',
        paid_date: format(new Date(), 'yyyy-MM-dd')
    });
    const [paymentLink, setPaymentLink] = useState('');
    const [adminNotes, setAdminNotes] = useState('');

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
            const installments = await base44.entities.Installment.filter({ id: installmentId });
            if (installments.length > 0) {
                const inst = installments[0];
                setInstallment(inst);
                setAdminNotes(inst.admin_notes || '');
                setPaymentLink(inst.payment_link || '');
                setPaymentData(prev => ({ ...prev, paid_amount: inst.amount }));

                const requests = await base44.entities.LoanRequest.filter({ id: inst.loan_request_id });
                if (requests.length > 0) {
                    setLoanRequest(requests[0]);
                }

                const allInst = await base44.entities.Installment.filter({ loan_request_id: inst.loan_request_id }, 'installment_number');
                setAllInstallments(allInst);
            }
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

    const registerPayment = async () => {
        try {
            await base44.entities.Installment.update(installmentId, {
                status: 'paid',
                paid_amount: paymentData.paid_amount,
                payment_method: paymentData.payment_method,
                paid_date: paymentData.paid_date
            });
            setInstallment(prev => ({ 
                ...prev, 
                status: 'paid',
                paid_amount: paymentData.paid_amount,
                payment_method: paymentData.payment_method,
                paid_date: paymentData.paid_date
            }));
            setShowPaymentDialog(false);
            toast.success('Pagamento registrado com sucesso!');
        } catch (error) {
            toast.error('Erro ao registrar pagamento');
        }
    };

    const savePaymentLink = async () => {
        try {
            await base44.entities.Installment.update(installmentId, { payment_link: paymentLink });
            setInstallment(prev => ({ ...prev, payment_link: paymentLink }));
            toast.success('Link de pagamento salvo!');
        } catch (error) {
            toast.error('Erro ao salvar link');
        }
    };

    const sendReminder = async () => {
        if (!loanRequest?.email) {
            toast.error('Email do cliente não encontrado');
            return;
        }

        try {
            const dueDate = format(new Date(installment.due_date), 'dd/MM/yyyy');
            await base44.integrations.Core.SendEmail({
                to: loanRequest.email,
                subject: `Lembrete: Parcela ${installment.installment_number} - Vencimento ${dueDate}`,
                body: `
Olá ${loanRequest.full_name},

Este é um lembrete sobre sua parcela ${installment.installment_number} do empréstimo CredPix.

📅 Data de Vencimento: ${dueDate}
💰 Valor: ${formatCurrency(installment.amount)}

${installment.payment_link ? `🔗 Link para Pagamento: ${installment.payment_link}` : ''}

Caso já tenha efetuado o pagamento, por favor desconsidere este e-mail.

Atenciosamente,
Equipe CredPix
                `.trim()
            });

            await base44.entities.Installment.update(installmentId, {
                reminder_sent: true,
                reminder_sent_at: new Date().toISOString()
            });

            setInstallment(prev => ({ ...prev, reminder_sent: true, reminder_sent_at: new Date().toISOString() }));
            setShowReminderDialog(false);
            toast.success('Lembrete enviado com sucesso!');
        } catch (error) {
            toast.error('Erro ao enviar lembrete');
        }
    };

    const sendOverdueNotification = async () => {
        if (!loanRequest?.email) {
            toast.error('Email do cliente não encontrado');
            return;
        }

        try {
            const daysOverdue = Math.abs(differenceInDays(new Date(installment.due_date), new Date()));
            const lateFee = installment.amount * 0.02;
            const interest = installment.amount * 0.01 * Math.ceil(daysOverdue / 30);
            const totalDue = installment.amount + lateFee + interest;

            await base44.integrations.Core.SendEmail({
                to: loanRequest.email,
                subject: `URGENTE: Parcela ${installment.installment_number} em atraso`,
                body: `
Olá ${loanRequest.full_name},

Identificamos que sua parcela ${installment.installment_number} está em atraso há ${daysOverdue} dias.

📅 Data de Vencimento: ${format(new Date(installment.due_date), 'dd/MM/yyyy')}
💰 Valor Original: ${formatCurrency(installment.amount)}
⚠️ Multa (2%): ${formatCurrency(lateFee)}
📈 Juros: ${formatCurrency(interest)}
💵 Total a Pagar: ${formatCurrency(totalDue)}

${installment.payment_link ? `🔗 Link para Pagamento: ${installment.payment_link}` : ''}

Entre em contato conosco para regularizar sua situação e evitar a negativação do seu nome nos órgãos de proteção ao crédito.

Atenciosamente,
Equipe CredPix
                `.trim()
            });

            await base44.entities.Installment.update(installmentId, {
                overdue_notification_sent: true,
                late_fee: lateFee,
                interest: interest
            });

            setInstallment(prev => ({ 
                ...prev, 
                overdue_notification_sent: true,
                late_fee: lateFee,
                interest: interest
            }));
            toast.success('Notificação de atraso enviada!');
        } catch (error) {
            toast.error('Erro ao enviar notificação');
        }
    };

    const saveNotes = async () => {
        try {
            await base44.entities.Installment.update(installmentId, { admin_notes: adminNotes });
            toast.success('Notas salvas!');
        } catch (error) {
            toast.error('Erro ao salvar notas');
        }
    };

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', page: 'AdminDashboard' },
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

    if (!installment) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-500 mb-4">Parcela não encontrada</p>
                    <Link to={createPageUrl('AdminInstallments')}>
                        <Button>Voltar</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const statusConfig = STATUS_CONFIG[installment.status] || STATUS_CONFIG.pending;
    const StatusIcon = statusConfig.icon;
    const daysUntilDue = differenceInDays(new Date(installment.due_date), new Date());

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
                            className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors"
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
                <header className="bg-white border-b px-6 py-4">
                    <div className="flex items-center gap-4">
                        <button className="lg:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
                            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                        <Link to={createPageUrl('AdminInstallments')}>
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Voltar
                            </Button>
                        </Link>
                        <div className="flex-1">
                            <h2 className="text-xl font-semibold text-slate-800">
                                Parcela {installment.installment_number}
                            </h2>
                        </div>
                        <Badge className={statusConfig.color}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusConfig.label}
                        </Badge>
                    </div>
                </header>

                <div className="p-6">
                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Main Info */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Installment Info */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Receipt className="w-5 h-5" />
                                        Detalhes da Parcela
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Valor</p>
                                            <p className="text-2xl font-bold text-slate-800">{formatCurrency(installment.amount)}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Vencimento</p>
                                            <p className="text-2xl font-bold text-slate-800">
                                                {format(new Date(installment.due_date), 'dd/MM/yyyy')}
                                            </p>
                                            {installment.status === 'pending' && daysUntilDue >= 0 && (
                                                <p className="text-sm text-amber-600">Vence em {daysUntilDue} dias</p>
                                            )}
                                            {installment.status === 'overdue' && (
                                                <p className="text-sm text-red-600">{Math.abs(daysUntilDue)} dias em atraso</p>
                                            )}
                                        </div>
                                        {installment.late_fee > 0 && (
                                            <div className="p-4 bg-red-50 rounded-lg">
                                                <p className="text-sm text-gray-500">Multa</p>
                                                <p className="text-xl font-bold text-red-600">{formatCurrency(installment.late_fee)}</p>
                                            </div>
                                        )}
                                        {installment.interest > 0 && (
                                            <div className="p-4 bg-red-50 rounded-lg">
                                                <p className="text-sm text-gray-500">Juros</p>
                                                <p className="text-xl font-bold text-red-600">{formatCurrency(installment.interest)}</p>
                                            </div>
                                        )}
                                        {installment.status === 'paid' && (
                                            <>
                                                <div className="p-4 bg-green-50 rounded-lg">
                                                    <p className="text-sm text-gray-500">Valor Pago</p>
                                                    <p className="text-xl font-bold text-green-600">{formatCurrency(installment.paid_amount)}</p>
                                                </div>
                                                <div className="p-4 bg-green-50 rounded-lg">
                                                    <p className="text-sm text-gray-500">Data do Pagamento</p>
                                                    <p className="text-xl font-bold text-green-600">
                                                        {installment.paid_date ? format(new Date(installment.paid_date), 'dd/MM/yyyy') : 'N/A'}
                                                    </p>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Client Info */}
                            {loanRequest && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <FileText className="w-5 h-5" />
                                            Dados do Cliente
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid sm:grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-gray-500">Nome</p>
                                                <p className="font-medium">{loanRequest.full_name}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">CPF</p>
                                                <p className="font-medium">{loanRequest.cpf}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Email</p>
                                                <p className="font-medium">{loanRequest.email}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Telefone</p>
                                                <p className="font-medium">{loanRequest.phone}</p>
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <Link to={createPageUrl('AdminRequestDetail') + '?id=' + loanRequest.id}>
                                                <Button variant="outline" size="sm">
                                                    Ver Solicitação Completa
                                                </Button>
                                            </Link>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Payment Link */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <LinkIcon className="w-5 h-5" />
                                        Link de Pagamento
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex gap-3">
                                        <Input
                                            value={paymentLink}
                                            onChange={(e) => setPaymentLink(e.target.value)}
                                            placeholder="https://..."
                                            className="flex-1"
                                        />
                                        <Button onClick={savePaymentLink}>
                                            <Save className="w-4 h-4 mr-2" />
                                            Salvar
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* All Installments */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Histórico de Parcelas</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {allInstallments.map((inst) => {
                                            const config = STATUS_CONFIG[inst.status] || STATUS_CONFIG.pending;
                                            return (
                                                <div 
                                                    key={inst.id}
                                                    className={`flex items-center justify-between p-3 rounded-lg ${
                                                        inst.id === installmentId ? 'bg-emerald-50 border border-emerald-200' : 'bg-gray-50'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-medium">{inst.installment_number}ª</span>
                                                        <span>{formatCurrency(inst.amount)}</span>
                                                        <span className="text-gray-500 text-sm">
                                                            {format(new Date(inst.due_date), 'dd/MM/yyyy')}
                                                        </span>
                                                    </div>
                                                    <Badge className={config.color}>{config.label}</Badge>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar Actions */}
                        <div className="space-y-6">
                            {/* Actions */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Ações</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {installment.status !== 'paid' && (
                                        <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
                                            <DialogTrigger asChild>
                                                <Button className="w-full bg-emerald-500 hover:bg-emerald-600">
                                                    <CheckCircle2 className="w-4 h-4 mr-2" />
                                                    Registrar Pagamento
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>Registrar Pagamento</DialogTitle>
                                                </DialogHeader>
                                                <div className="space-y-4 py-4">
                                                    <div>
                                                        <Label>Valor Pago</Label>
                                                        <Input
                                                            type="number"
                                                            value={paymentData.paid_amount}
                                                            onChange={(e) => setPaymentData({...paymentData, paid_amount: parseFloat(e.target.value)})}
                                                            className="mt-1"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label>Método de Pagamento</Label>
                                                        <Select 
                                                            value={paymentData.payment_method}
                                                            onValueChange={(v) => setPaymentData({...paymentData, payment_method: v})}
                                                        >
                                                            <SelectTrigger className="mt-1">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="pix">PIX</SelectItem>
                                                                <SelectItem value="boleto">Boleto</SelectItem>
                                                                <SelectItem value="card">Cartão</SelectItem>
                                                                <SelectItem value="transfer">Transferência</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div>
                                                        <Label>Data do Pagamento</Label>
                                                        <Input
                                                            type="date"
                                                            value={paymentData.paid_date}
                                                            onChange={(e) => setPaymentData({...paymentData, paid_date: e.target.value})}
                                                            className="mt-1"
                                                        />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>
                                                        Cancelar
                                                    </Button>
                                                    <Button className="bg-emerald-500 hover:bg-emerald-600" onClick={registerPayment}>
                                                        Confirmar Pagamento
                                                    </Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    )}

                                    <Dialog open={showReminderDialog} onOpenChange={setShowReminderDialog}>
                                        <DialogTrigger asChild>
                                            <Button variant="outline" className="w-full">
                                                <Bell className="w-4 h-4 mr-2" />
                                                Enviar Lembrete
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Enviar Lembrete de Vencimento</DialogTitle>
                                            </DialogHeader>
                                            <div className="py-4">
                                                <p className="text-sm text-gray-600 mb-4">
                                                    Será enviado um email para <strong>{loanRequest?.email}</strong> com os detalhes da parcela.
                                                </p>
                                                {installment.reminder_sent && (
                                                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                                                        Lembrete já enviado em {format(new Date(installment.reminder_sent_at), 'dd/MM/yyyy HH:mm')}
                                                    </div>
                                                )}
                                            </div>
                                            <DialogFooter>
                                                <Button variant="outline" onClick={() => setShowReminderDialog(false)}>
                                                    Cancelar
                                                </Button>
                                                <Button onClick={sendReminder}>
                                                    <Mail className="w-4 h-4 mr-2" />
                                                    Enviar
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>

                                    {installment.status === 'overdue' && (
                                        <Button 
                                            variant="outline" 
                                            className="w-full text-red-600 border-red-600 hover:bg-red-50"
                                            onClick={sendOverdueNotification}
                                        >
                                            <AlertCircle className="w-4 h-4 mr-2" />
                                            Notificar Atraso
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Notes */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Notas</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Textarea
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        placeholder="Adicione notas..."
                                        rows={4}
                                        className="mb-3"
                                    />
                                    <Button variant="outline" className="w-full" onClick={saveNotes}>
                                        Salvar Notas
                                    </Button>
                                </CardContent>
                            </Card>

                            {/* Info */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Informações</CardTitle>
                                </CardHeader>
                                <CardContent className="text-sm space-y-3">
                                    <div>
                                        <p className="text-gray-500">Criado em</p>
                                        <p className="font-medium">
                                            {format(new Date(installment.created_date), 'dd/MM/yyyy HH:mm')}
                                        </p>
                                    </div>
                                    {installment.reminder_sent && (
                                        <div>
                                            <p className="text-gray-500">Lembrete Enviado</p>
                                            <p className="font-medium text-amber-600">
                                                {format(new Date(installment.reminder_sent_at), 'dd/MM/yyyy HH:mm')}
                                            </p>
                                        </div>
                                    )}
                                    {installment.overdue_notification_sent && (
                                        <div>
                                            <p className="text-gray-500">Notificação de Atraso</p>
                                            <p className="font-medium text-red-600">Enviada</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}