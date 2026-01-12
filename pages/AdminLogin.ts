import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Loader2, ShieldCheck } from 'lucide-react';

export default function AdminLogin() {
    const navigate = useNavigate();

    useEffect(() => {
        checkAdminAccess();
    }, []);

    const checkAdminAccess = async () => {
        try {
            const isAuth = await base44.auth.isAuthenticated();
            if (!isAuth) {
                base44.auth.redirectToLogin(createPageUrl('AdminLogin'));
                return;
            }

            const user = await base44.auth.me();
            if (user.role === 'admin') {
                navigate(createPageUrl('AdminDashboard'));
            } else {
                // Not admin, redirect to client area
                navigate(createPageUrl('ClientArea'));
            }
        } catch (error) {
            base44.auth.redirectToLogin(createPageUrl('AdminLogin'));
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
            <div className="text-center">
                <ShieldCheck className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <Loader2 className="w-8 h-8 animate-spin text-white mx-auto mb-4" />
                <p className="text-white">Verificando acesso...</p>
            </div>
        </div>
    );
}