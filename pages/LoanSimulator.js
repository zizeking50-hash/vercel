import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Calculator, ArrowRight } from 'lucide-react';
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from 'framer-motion';

const AVAILABLE_AMOUNTS = [1000, 1500, 2000, 3000, 4000, 5000];

export default function LoanSimulator() {
    const navigate = useNavigate();
    const [loanAmount, setLoanAmount] = useState(1000);
    const [installments, setInstallments] = useState(6);

    const calculations = useMemo(() => {
        const depositRate = 0.25;
        const depositAmount = loanAmount * depositRate;
        const installmentValue = (loanAmount * 1.25) / installments;
        
        return {
            depositAmount,
            installmentValue: installmentValue.toFixed(2)
        };
    }, [loanAmount, installments]);

    const handleSubmit = () => {
        const params = new URLSearchParams({
            amount: loanAmount.toString(),
            installments: installments.toString(),
            deposit: calculations.depositAmount.toString(),
            installmentValue: calculations.installmentValue
        });
        navigate(createPageUrl('LoanForm') + '?' + params.toString());
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Card className="shadow-xl border-0">
                        <CardHeader className="pb-4">
                            <CardTitle className="flex items-center gap-3 text-slate-800">
                                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                                    <Calculator className="w-5 h-5 text-emerald-600" />
                                </div>
                                Simulador de Crédito
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            {/* Valor */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-gray-600 font-medium">Valor:</label>
                                    <span className="text-2xl font-bold text-emerald-500">
                                        {formatCurrency(loanAmount)}
                                    </span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {AVAILABLE_AMOUNTS.map((amount) => (
                                        <button
                                            key={amount}
                                            onClick={() => setLoanAmount(amount)}
                                            className={`py-3 px-4 rounded-lg border-2 font-semibold transition-all ${
                                                loanAmount === amount
                                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                    : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-300'
                                            }`}
                                        >
                                            {formatCurrency(amount)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Parcelas */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-gray-600 font-medium">Parcelas:</label>
                                    <span className="text-2xl font-bold text-emerald-500">{installments}x</span>
                                </div>
                                <Slider
                                    value={[installments]}
                                    onValueChange={(value) => setInstallments(value[0])}
                                    min={3}
                                    max={12}
                                    step={1}
                                    className="w-full"
                                />
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>3x</span>
                                    <span>12x</span>
                                </div>
                            </div>

                            {/* Resumo */}
                            <div className="bg-emerald-50 rounded-xl p-5 space-y-3">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Entrada (25%)</p>
                                        <p className="text-xl font-bold text-emerald-600">
                                            {formatCurrency(calculations.depositAmount)}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">{installments}x de</p>
                                        <p className="text-xl font-bold text-slate-800">
                                            {formatCurrency(calculations.installmentValue)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Botão */}
                            <Button 
                                onClick={handleSubmit}
                                className="w-full h-14 bg-emerald-500 hover:bg-emerald-600 text-white text-lg font-semibold rounded-xl shadow-lg shadow-emerald-500/30"
                            >
                                SOLICITAR CRÉDITO
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}