import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from './utils';
import { Menu, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function Layout({ children, currentPageName }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const authenticated = await base44.auth.isAuthenticated();
                setIsAuthenticated(authenticated);
                if (authenticated) {
                    const userData = await base44.auth.me();
                    setUser(userData);
                }
            } catch (e) {
                setIsAuthenticated(false);
            }
        };
        checkAuth();
    }, []);

    const isAdminPage = currentPageName?.includes('Admin');
    const isClientArea = currentPageName === 'ClientArea';

    if (isAdminPage) {
        return children;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <style>{`
                :root {
                    --primary: #22c55e;
                    --primary-dark: #16a34a;
                    --primary-light: #dcfce7;
                    --secondary: #1e3a5f;
                }
            `}</style>
            
            {/* Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link to={createPageUrl('Home')} className="flex items-center">
                            <span className="text-2xl font-bold text-emerald-500">CredPix</span>
                        </Link>
                        
                        {/* Desktop Navigation */}
                        <nav className="hidden md:flex items-center space-x-6">
                            <Link 
                                to={createPageUrl('HowItWorks')} 
                                className="text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                Como Funciona
                            </Link>
                            <Link 
                                to={createPageUrl('ClientArea')} 
                                className="px-4 py-2 border border-emerald-500 text-emerald-500 rounded-full hover:bg-emerald-50 transition-colors"
                            >
                                Área do Cliente
                            </Link>
                            <Link 
                                to={createPageUrl('LoanSimulator')} 
                                className="px-4 py-2 bg-emerald-500 text-white rounded-full hover:bg-emerald-600 transition-colors"
                            >
                                Simular Agora
                            </Link>
                        </nav>

                        {/* Mobile menu button */}
                        <button 
                            className="md:hidden p-2"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation */}
                {mobileMenuOpen && (
                    <div className="md:hidden bg-white border-t border-gray-100 py-4">
                        <nav className="flex flex-col space-y-4 px-4">
                            <Link 
                                to={createPageUrl('HowItWorks')} 
                                className="text-gray-600 hover:text-gray-900"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Como Funciona
                            </Link>
                            <Link 
                                to={createPageUrl('ClientArea')} 
                                className="text-emerald-500"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Área do Cliente
                            </Link>
                            <Link 
                                to={createPageUrl('LoanSimulator')} 
                                className="px-4 py-2 bg-emerald-500 text-white rounded-full text-center"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Simular Agora
                            </Link>
                        </nav>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main>
                {children}
            </main>

            {/* Footer */}
            {!isClientArea && (
                <footer className="bg-slate-800 text-white py-8">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="flex space-x-6 text-sm">
                                <Link to={createPageUrl('Terms')} className="hover:text-emerald-400 transition-colors">
                                    Termos de Uso
                                </Link>
                                <Link to={createPageUrl('FAQ')} className="hover:text-emerald-400 transition-colors">
                                    Dúvidas Frequentes
                                </Link>
                                <Link to={createPageUrl('AdminLogin')} className="hover:text-emerald-400 transition-colors">
                                    Administração
                                </Link>
                            </div>
                            <p className="text-sm text-gray-400">
                                © 2024 CredPix. Todos os direitos reservados.
                            </p>
                        </div>
                    </div>
                </footer>
            )}
        </div>
    );
}