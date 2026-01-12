import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    User, Phone, Mail, MapPin, FileText, CreditCard, 
    Camera, CheckCircle2, ArrowRight, ArrowLeft, Loader2,
    Key, Upload
} from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

const STEPS = [
    { id: 1, title: 'Dados Pessoais', icon: User },
    { id: 2, title: 'Endereço', icon: MapPin },
    { id: 3, title: 'Chave PIX', icon: Key },
    { id: 4, title: 'Documentos', icon: FileText },
    { id: 5, title: 'Pagamento', icon: CreditCard },
    { id: 6, title: 'Contrato', icon: CheckCircle2 },
];

export default function LoanForm() {
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(window.location.search);
    
    const [currentStep, setCurrentStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [contractAccepted, setContractAccepted] = useState(false);
    
    const [formData, setFormData] = useState({
        loan_amount: parseFloat(urlParams.get('amount')) || 1000,
        installments: parseInt(urlParams.get('installments')) || 6,
        deposit_amount: parseFloat(urlParams.get('deposit')) || 250,
        installment_value: parseFloat(urlParams.get('installmentValue')) || 208.33,
        full_name: '',
        cpf: '',
        email: '',
        phone: '',
        birth_date: '',
        address: '',
        city: '',
        state: '',
        zip_code: '',
        pix_key: '',
        pix_key_type: 'cpf',
        document_front_url: '',
        document_back_url: '',
        selfie_url: '',
        card_holder_name: '',
        card_number: '',
        card_expiry: '',
        card_cvv: '',
        card_type: 'credit',
        contract_signed: false
    });

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const formatCPF = (value) => {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})/, '$1-$2')
            .replace(/(-\d{2})\d+?$/, '$1');
    };

    const formatPhone = (value) => {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{5})(\d)/, '$1-$2')
            .replace(/(-\d{4})\d+?$/, '$1');
    };

    const formatCardNumber = (value) => {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{4})(\d)/, '$1 $2')
            .replace(/(\d{4})(\d)/, '$1 $2')
            .replace(/(\d{4})(\d)/, '$1 $2')
            .replace(/(\d{4})\d+?$/, '$1');
    };

    const formatExpiry = (value) => {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{2})(\d)/, '$1/$2')
            .replace(/(\/\d{2})\d+?$/, '$1');
    };

    const formatCEP = (value) => {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{5})(\d)/, '$1-$2')
            .replace(/(-\d{3})\d+?$/, '$1');
    };

    const handleFileUpload = async (file, field) => {
        if (!file) return;
        setIsLoading(true);
        try {
            const result = await base44.integrations.Core.UploadFile({ file });
            updateField(field, result.file_url);
        } catch (error) {
            console.error('Upload error:', error);
        }
        setIsLoading(false);
    };

    const nextStep = () => {
        if (currentStep < STEPS.length) {
            setCurrentStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            const requestData = {
                ...formData,
                contract_signed: true,
                contract_signed_at: new Date().toISOString(),
                status: 'pending'
            };
            
            const result = await base44.entities.LoanRequest.create(requestData);
            navigate(createPageUrl('LoanSuccess') + '?id=' + result.id);
        } catch (error) {
            console.error('Submit error:', error);
        }
        setIsLoading(false);
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="full_name">Nome Completo</Label>
                            <Input
                                id="full_name"
                                value={formData.full_name}
                                onChange={(e) => updateField('full_name', e.target.value)}
                                placeholder="Seu nome completo"
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="cpf">CPF</Label>
                            <Input
                                id="cpf"
                                value={formData.cpf}
                                onChange={(e) => updateField('cpf', formatCPF(e.target.value))}
                                placeholder="000.000.000-00"
                                maxLength={14}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="email">E-mail</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => updateField('email', e.target.value)}
                                placeholder="seu@email.com"
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="phone">Telefone</Label>
                            <Input
                                id="phone"
                                value={formData.phone}
                                onChange={(e) => updateField('phone', formatPhone(e.target.value))}
                                placeholder="(00) 00000-0000"
                                maxLength={15}
                                className="mt-1"
                            />
 