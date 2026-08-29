import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CheckoutModal from '../components/checkout/CheckoutModal';

export default function PricingPage() {
    const { user } = useAuth();
    const [isAnnual, setIsAnnual] = useState(false);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState('pro');

    const handleOpenCheckout = (planId) => {
        setSelectedPlanForCheckout(planId);
        setIsCheckoutOpen(true);
    };

    return (
        <div className="p-margin-mobile md:p-margin-desktop max-w-6xl mx-auto">
            <ToastContainer />
            <div className="text-center mb-16">
                <h1 className="text-display-sm font-bold text-on-surface mb-4">Planes y Suscripciones</h1>
                <p className="text-body-lg text-on-surface-variant mb-10 max-w-2xl mx-auto">Elige el plan que mejor se adapte a tu negocio y comienza a vender en minutos.</p>
                
                {/* Toggle Mensual / Anual */}
                <div className="flex items-center justify-center gap-4 bg-surface-container-low p-2 rounded-full inline-flex border border-outline-variant/30 shadow-sm">
                    <button 
                        onClick={() => setIsAnnual(false)}
                        className={`px-6 py-2 rounded-full font-label-md font-bold transition-all ${!isAnnual ? 'bg-primary text-on-primary shadow-md' : 'text-on-surface-variant hover:text-on-surface'}`}
                    >
                        Mensual
                    </button>
                    <button 
                        onClick={() => setIsAnnual(true)}
                        className={`px-6 py-2 rounded-full font-label-md font-bold transition-all flex items-center gap-2 ${isAnnual ? 'bg-primary text-on-primary shadow-md' : 'text-on-surface-variant hover:text-on-surface'}`}
                    >
                        Anual <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-widest ${isAnnual ? 'bg-white text-primary' : 'bg-primary/10 text-primary'}`}>-17%</span>
                    </button>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Plan Free */}
                <div className="bg-surface-container-lowest rounded-[32px] shadow-sm border border-outline-variant/30 p-8 flex flex-col hover:border-outline-variant/60 transition-colors">
                    <h3 className="text-headline-sm font-bold text-on-surface mb-2">Básico / Gratuito</h3>
                    <p className="text-body-md text-on-surface-variant mb-8 flex-1">Para empezar a vender online rápidamente.</p>
                    <div className="mb-8">
                        <span className="text-display-md font-bold text-on-surface">$0</span>
                    </div>
                    <ul className="space-y-4 mb-10">
                        <li className="flex items-center text-on-surface font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-primary">check_circle</span> 1 Catálogo activo</li>
                        <li className="flex items-center text-on-surface font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-primary">check_circle</span> Hasta 10 productos</li>
                        <li className="flex items-center text-on-surface font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-primary">check_circle</span> Pedidos por WhatsApp</li>
                    </ul>
                    <button className="w-full py-4 px-4 bg-surface-container-low text-on-surface-variant font-label-md font-bold rounded-full cursor-not-allowed border border-outline-variant/20">
                        Plan Actual
                    </button>
                </div>

                {/* Plan Pro */}
                <div className="bg-primary rounded-[32px] shadow-lg p-8 flex flex-col transform md:-translate-y-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-tertiary text-on-tertiary text-[11px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-wider">Más Popular</div>
                    <h3 className="text-headline-sm font-bold text-on-primary mb-2 mt-2">Profesional</h3>
                    <p className="text-on-primary/80 mb-8 flex-1">Perfecto para negocios en crecimiento.</p>
                    <div className="mb-8 flex items-baseline">
                        <span className="text-display-md font-bold text-on-primary">{isAnnual ? '$99.90' : '$9.99'}</span>
                        <span className="text-on-primary/80 font-label-md ml-2">{isAnnual ? '/año' : '/mes'}</span>
                    </div>
                    <ul className="space-y-4 mb-10">
                        <li className="flex items-center text-on-primary font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-tertiary">check_circle</span> 3 Catálogos activos</li>
                        <li className="flex items-center text-on-primary font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-tertiary">check_circle</span> 50 productos por catálogo</li>
                        <li className="flex items-center text-on-primary font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-tertiary">check_circle</span> Estadísticas avanzadas</li>
                        <li className="flex items-center text-on-primary font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-tertiary">check_circle</span> Plantillas premium</li>
                    </ul>
                    <button 
                        onClick={() => handleOpenCheckout('pro')}
                        className="w-full py-4 px-4 bg-on-primary text-primary font-label-md font-bold rounded-full hover:bg-surface-container-lowest transition-transform hover:scale-[1.02] shadow-sm flex items-center justify-center gap-2"
                    >
                        <span className="material-symbols-outlined text-[20px]">shopping_cart_checkout</span>
                        Actualizar a Plan Pro
                    </button>
                </div>

                {/* Plan Enterprise */}
                <div className="bg-surface-container-lowest rounded-[32px] shadow-sm border border-outline-variant/30 p-8 flex flex-col hover:border-outline-variant/60 transition-colors">
                    <h3 className="text-headline-sm font-bold text-on-surface mb-2">Empresarial</h3>
                    <p className="text-body-md text-on-surface-variant mb-8 flex-1">Soluciones a medida y recursos ilimitados.</p>
                    <div className="mb-8">
                        <span className="text-headline-lg font-bold text-on-surface">A consultar</span>
                    </div>
                    <ul className="space-y-4 mb-10 flex-1">
                        <li className="flex items-center text-on-surface font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-primary">rocket_launch</span> Catálogos ilimitados</li>
                        <li className="flex items-center text-on-surface font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-primary">rocket_launch</span> Productos ilimitados</li>
                        <li className="flex items-center text-on-surface font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-primary">rocket_launch</span> Dominio personalizado</li>
                        <li className="flex items-center text-on-surface font-body-md"><span className="material-symbols-outlined text-[20px] mr-3 text-primary">rocket_launch</span> Soporte prioritario</li>
                    </ul>
                    <button 
                        onClick={() => handleOpenCheckout('enterprise')}
                        className="w-full py-4 px-4 bg-inverse-surface text-inverse-on-surface font-label-md font-bold rounded-full hover:bg-on-surface transition-transform hover:scale-[1.02] shadow-sm flex items-center justify-center gap-2"
                    >
                        <span className="material-symbols-outlined text-[20px]">shopping_cart_checkout</span>
                        Contratar Plan Enterprise
                    </button>
                </div>
            </div>

            <div className="mt-16 bg-surface-container-low rounded-[32px] p-8 md:p-12 border border-outline-variant/20 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1">
                    <h3 className="text-headline-sm font-bold text-on-surface mb-4">¿No tienes tarjeta de crédito o cuenta PayPal?</h3>
                    <p className="text-body-lg text-on-surface-variant mb-6">
                        Puedes pagar tu suscripción mediante transferencia bancaria local en Nicaragua (BAC / Banpro / Lafise). 
                        Una vez realizada la transferencia, contáctanos por WhatsApp para activar tu plan manualmente.
                    </p>
                </div>
                <div className="w-full md:w-auto bg-surface-container-lowest p-6 rounded-[24px] border border-outline-variant/30 shadow-sm">
                    <p className="text-label-md font-bold text-on-surface-variant uppercase tracking-wide mb-2">BAC Credomatic (Dólares)</p>
                    <p className="text-headline-md font-bold text-primary mb-2">123456789</p>
                    <p className="text-body-md text-on-surface">A nombre de: <span className="font-bold">NicaSpot S.A.</span></p>
                </div>
            </div>

            {/* Modal de Checkout */}
            <CheckoutModal
                isOpen={isCheckoutOpen}
                selectedPlan={selectedPlanForCheckout}
                initialIsAnnual={isAnnual}
                onClose={() => setIsCheckoutOpen(false)}
            />
        </div>
    );
}
