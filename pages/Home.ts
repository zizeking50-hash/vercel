import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowRight, Wallet, CreditCard, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
    const features = [
        {
            icon: Wallet,
            title: "Sem Burocracia",
            description: "Aprovação para negativados através do sistema de garantia parceiro.",
            color: "bg-emerald-100 text-emerald-600"
        },
        {
            icon: CreditCard,
            title: "Caução no Cartão",
            description: "O valor do empréstimo cai limpo no seu PIX. O cartão é apenas a segurança.",
            color: "bg-emerald-100 text-emerald-600"
        },
        {
            icon: Clock,
            title: "90 Dias de Carência",
            description: "Receba hoje e a primeira parcela fica só para daqui a 3 meses.",
            color: "bg-emerald-100 text-emerald-600"
        }
    ];

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-b from-emerald-50 to-white overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-30">
                    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <defs>
                            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(34, 197, 94, 0.1)" strokeWidth="0.5"/>
                            </pattern>
                        </defs>
                        <rect width="100" height="100" fill="url(#grid)"/>
                    </svg>
 