import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
    User, FileText, Clock, CheckCircle2, XCircle, 
    AlertCircle, Upload, LogOut, CreditCard, Receipt,
    ChevronRight, Loader2, Eye
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const STATUS_CONFIG = {
    pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    documents_sent: { label: 'Documentos Enviados', color: 'bg-blue-100 text-blue-800', icon: FileText },
    under_review: { label: 'Em Análise', color: 'bg-purple-100 text-purple-800', icon: Eye },
    approved: { label: 'Aprovado', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
    rejected: { label: 'Negado', color: 'bg-red-100 text-red-800', icon: XCircle },
    deposit_pending: { label: 'Aguardando Caução', color: 'bg-orange-100 text-orange-800', icon: CreditCard },
    deposit_paid: { label: 'Caução Confirmada', color: 'bg-emerald-100 text-emerald-800', icon: CheckCircle2 },
    completed: { label: 'Concluído', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
    cancelled: { label: 'Cancelado', color: 'bg-gray-100 text-gray-800', icon: XCircle }
};

export default function ClientArea() {
    const navigate = useNavigate();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [loanRequests, setLoanRequests] = useState([]);
    const [paymentProofs, setPaymentProofs] = useState([]);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showUploadDialog, setShowUploadDialog] = useState(false);
    const [uploadType, setUploadType] = useState('deposit');
    const [uploadingFile, setUploadingFile] = useState(false);
 