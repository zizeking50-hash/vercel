import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { 
    LayoutDashboard, FileText, Settings, LogOut, 
    Search, Filter, Eye, Menu, X, ChevronDown, Receipt
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STATUS_CONFIG = {
    pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
    documents_sent: { label: 'Docs Enviados', color: 'bg-blue-100 text-blue-800' },
    under_review: { label: 'Em Análise', color: 'bg-purple-100 text-purple-800' },
    approved: { label: 'Aprovado', color: 'bg-green-100 text-green-800' },
    rejected: { label: 'Negado', color: 'bg-red-100 text-red-800' },
    deposit_pending: { label: 'Aguard. Caução', color: 'bg-orange-100 text-orange-800' },
    deposit_paid: { label: 'Caução Paga', color: 'bg-emerald-100 text-emerald-800' },
    completed: { label: 'Concluído', color: 'bg-green-100 text-green-800' },
    cancelled: { label: 'Cancelado', color: 'bg-gray-100 text-gray-800' }
};

export default function AdminRequests() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loanRequests, setLoanRequests] = useState([]);
    const [filteredRequests, setFilteredRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        checkAdminAccess();
    }, []);

    useEffect(() => {
        filterRequests();
 