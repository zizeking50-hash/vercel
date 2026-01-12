import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { 
    LayoutDashboard, FileText, Settings, LogOut, 
    Plus, Trash2, Edit, Save, X, Menu, Key, Link as LinkIcon, Receipt
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from 'sonner';

export default function AdminSettings() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [paymentConfigs, setPaymentConfigs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [editingConfig, setEditingConfig] = useState(null);
    
    const [formData, setFormData] = useState({
        name: '',
        pix_key: '',
        pix_key_type: 'cpf',
        pix_holder_name: '',
        payment_link: '',
        description: '',
        is_active: true
    });

    useEffect(() => {
        checkAdminAccess();
    }, []);

    const checkAdminAccess = async () => {
 