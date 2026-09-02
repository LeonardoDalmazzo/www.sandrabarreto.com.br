
import React from 'react';

interface HeroProps {
    title?: React.ReactNode;
    subtitle?: React.ReactNode;
}

const Hero: React.FC<HeroProps> = ({ title, subtitle }) => {
    return (
        <section
            className="relative text-brand-dark min-h-[60vh] md:min-h-[85vh] flex items-center overflow-hidden"
        >
            <img 
                src="https://picsum.photos/seed/modern-clinic/1600/900" 
                alt="Consultório de Podologia moderno e limpo"
                className="absolute inset-0 w-full h-full object-cover -z-20"
                width="1600"
                height="900"
                loading="eager"
                fetchPriority="high"
            />
            
            {/* White Overlay for Black Text */}
            <div className="absolute inset-0 bg-white/85 -z-10"></div>
            
            <div className="container mx-auto px-6 text-center relative z-10 pt-10">
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold mb-6 tracking-tight leading-tight text-brand-dark drop-shadow-sm">
                    {title || (
                        <>
                            Podologia em Campo Belo e Moema: <br className="hidden md:block" />
                            <span className="text-brand-primary">Saúde e Bem-Estar</span> para Seus Pés
                        </>
                    )}
                </h1>
                
                {/* Decorative separator */}
                <div className="w-24 h-1 bg-brand-primary mx-auto mb-8 rounded-full shadow-sm"></div>

                <div className="text-lg md:text-xl text-gray-800 mb-10 max-w-3xl mx-auto font-light leading-relaxed">
                    {subtitle ? (
                        subtitle
                    ) : (
                        <p>
                             Clínica especializada localizada na Zona Sul de SP. Atendimento de excelência para moradores de <strong>Campo Belo, Moema, Brooklin e Vila Olímpia</strong>. Entre em contato com a Dra. Sandra Barreto.
                        </p>
                    )}
                </div>
                <div className="flex flex-col items-center">
                    <a
                        href="https://wa.me/5511952851860?text=Ola%20vim%20atraves%20do%20site%20e%20gostaria%20De%20entrar%20em%20contato"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-brand-secondary font-sans rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary hover:bg-brand-dark shadow-xl transform hover:-translate-y-1 hover:scale-105"
                    >
                        Falar no WhatsApp
                        <svg className="w-5 h-5 ml-2 -mr-1 transition-transform group-hover:translate-x-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                    </a>
                    <p className="mt-3 text-sm font-medium text-gray-700">Resposta rápida via WhatsApp para alívio imediato e agendamentos</p>

                    {/* Proximity & Trust Micro-Badges aligned with Google Search Console queries */}
                    <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-4xl text-left">
                        <div className="bg-white/95 backdrop-blur-sm p-3.5 rounded-xl border border-teal-100 shadow-sm flex items-start gap-2.5">
                            <span className="text-amber-500 text-lg leading-none mt-0.5">⭐</span>
                            <div>
                                <p className="text-xs font-bold text-gray-900">5.0 no Google</p>
                                <p className="text-[11px] text-gray-600">142 avaliações reais</p>
                            </div>
                        </div>
                        <div className="bg-white/95 backdrop-blur-sm p-3.5 rounded-xl border border-teal-100 shadow-sm flex items-start gap-2.5">
                            <span className="text-brand-primary text-lg leading-none mt-0.5">📍</span>
                            <div>
                                <p className="text-xs font-bold text-gray-900">R. Vieira de Morais, 1466</p>
                                <p className="text-[11px] text-gray-600">Campo Belo (Raio &lt;800m)</p>
                            </div>
                        </div>
                        <div className="bg-white/95 backdrop-blur-sm p-3.5 rounded-xl border border-teal-100 shadow-sm flex items-start gap-2.5">
                            <span className="text-teal-600 text-lg leading-none mt-0.5">🚗</span>
                            <div>
                                <p className="text-xs font-bold text-gray-900">Consultório & Domiciliar</p>
                                <p className="text-[11px] text-gray-600">Home Care na Zona Sul</p>
                            </div>
                        </div>
                        <div className="bg-white/95 backdrop-blur-sm p-3.5 rounded-xl border border-teal-100 shadow-sm flex items-start gap-2.5">
                            <span className="text-emerald-600 text-lg leading-none mt-0.5">🕒</span>
                            <div>
                                <p className="text-xs font-bold text-gray-900">Seg a Sex 8h-19h • Sáb 8h-14h</p>
                                <p className="text-[11px] text-gray-600">Encaixes rápidos de urgência</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
