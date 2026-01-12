import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, Copy, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function LoanSuccess() {
    const urlParams = new URLSearchParams(window.location.search);
    const requestId = urlParams.get('id');
    
    const [loanRequest, setLoanRequest] = useState(null);
    const [paymentConfig, setPaymentConfig] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                if (requestId) {
                    const requests = await base44.entities.LoanRequest.filter({ id: requestId });
                    if (requests.length > 0) {
                        setLoanRequest(requests[0]);
                    }
                }
                
                const configs = await base44.entities.PaymentConfig.filter({ is_active: true });
                if (configs.length > 0) {
                    setPaymentConfig(configs[0]);
                }
            } catch (error) {
                console.error('Error loading data:', error);
            }
            setIsLoading(false);
        };
        loadData();
    }, [requestId]);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success('Copiado para a área de transferência!');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-lg mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-8"
                >
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800 mb-2">
                        Solicitação Enviada!
                    </h1>
                    <p className="text-gray-600">
                        Sua solicitação de empréstimo foi recebida com sucesso.
                    </p>
                </motion.div>

                {loanRequest && (
                    <Card className="mb-6">
                        <CardContent className="p-6">
                            <h2 className="font-semibold text-slate-800 mb-4">Resumo da Solicitação</h2>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Valor Solicitado:</span>
                                    <span className="font-semibold">{formatCurrency(loanRequest.loan_amount)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Parcelas:</span>
                                    <span className="font-semibold">{loanRequest.installments}x de {formatCurrency(loanRequest.installment_value)}</span>
                                </div>
                                <div className="flex justify-between border-t pt-3">
                                    <span className="text-gray-600">Caução (25%):</span>
                                    <span className="font-bold text-emerald-600">{formatCurrency(loanRequest.deposit_amount)}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Card className="mb-6 border-amber-200 bg-amber-50">
                    <CardContent className="p-6">
                        <h2 className="font-semibold text-amber-800 mb-4">⚠️ Próximo Passo: Pagamento da Caução</h2>
                        <p className="text-sm text-amber-700 mb-4">
                            Para liberar o seu empréstimo, realize o pagamento da caução via PIX:
                        </p>

                        {paymentConfig ? (
                            <div className="bg-white rounded-lg p-4 space-y-3">
                                <div>
                                    <p className="text-xs text-gray-500">Chave PIX ({paymentConfig.pix_key_type?.toUpperCase()})</p>
                                    <div className="flex items-center gap-2">
                                        <p className="font-mono font-semibold text-slate-800">{paymentConfig.pix_key}</p>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => copyToClipboard(paymentConfig.pix_key)}
                                            className="h-8 w-8 p-0"
                                        >
                                            <Copy className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                                {paymentConfig.pix_holder_name && (
                                    <div>
                                        <p className="text-xs text-gray-500">Titular</p>
                                        <p className="font-semibold text-slate-800">{paymentConfig.pix_holder_name}</p>
                                    </div>
                                )}
                                {loanRequest && (
                                    <div>
                                        <p className="text-xs text-gray-500">Valor</p>
                                        <p className="font-bold text-lg text-emerald-600">{formatCurrency(loanRequest.deposit_amount)}</p>
                                    </div>
                                )}
                                {paymentConfig.payment_link && (
                                    <a
 