
import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-900 text-gray-200">
            <div className="container mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 text-center md:text-left">
                    
                    {/* Brand Info */}
                    <div className="lg:col-span-2">
                        <h4 className="text-xl font-serif font-bold text-white mb-2">Sandra Barreto</h4>
                        <address className="not-italic text-gray-400 text-sm leading-relaxed mb-4">
                            R. Vieira de Morais, 1466<br/>
                            Campo Belo, São Paulo - SP<br/>
                            CEP 04617-005
                        </address>
                        <p className="text-xs text-gray-500 opacity-70 mb-4">Clínica de Referência em SP & Portal Nacional de Podologia</p>
                        <a href="https://wa.me/5511952851860?text=Ola%20vim%20atraves%20do%20site%20e%20gostaria%20De%20agendar" target="_blank" rel="noopener noreferrer" className="text-brand-primary hover:text-white font-bold text-sm transition-colors">
                            (11) 95285-1860
                        </a>
                    </div>

                    {/* Service Areas (SP) */}
                    <div>
                        <h5 className="text-lg font-bold text-white mb-3">Serviços em SP</h5>
                        <ul className="text-sm text-gray-400 space-y-1.5">
                            <li><a href="#podologa-perto-de-mim" className="hover:text-white transition-colors font-semibold text-brand-primary">Podóloga Perto de Mim</a></li>
                            <li><a href="#podologo-perto-de-mim" className="hover:text-white transition-colors font-medium">Podólogo Perto de Mim</a></li>
                            <li><a href="#podologia-campo-belo" className="hover:text-white transition-colors">Podologia no Campo Belo</a></li>
                            <li><a href="#podologia-a-domicilio-perto-de-mim" className="hover:text-white transition-colors text-teal-300 font-medium">Podologia a Domicílio SP</a></li>
                            <li><a href="#podologia-perto-de-mim-dentro-de-800m" className="hover:text-white transition-colors">Podologia Dentro de 800m</a></li>
                            <li><a href="#unha-encravada-perto-de-mim" className="hover:text-white transition-colors">Unha Encravada Perto de Mim</a></li>
                            <li><a href="#verruga-plantar-perto-de-mim" className="hover:text-white transition-colors">Verruga Plantar (HPV)</a></li>
                            <li><a href="#micose-unha-perto-de-mim" className="hover:text-white transition-colors">Micose de Unha a Laser</a></li>
                            <li><a href="#podologia-perto-de-mim-aberto-agora" className="hover:text-white transition-colors text-brand-secondary font-medium">Aberto Agora / Plantão</a></li>
                            <li><a href="#podologia-perto-de-mim-bem-avaliada" className="hover:text-white transition-colors text-amber-400 font-semibold flex items-center gap-1">Avaliação ⭐ 5.0 Google</a></li>
                        </ul>
                    </div>

                    {/* National Guides */}
                    <div>
                        <h5 className="text-lg font-bold text-white mb-3">Guias por Estado</h5>
                        <ul className="text-sm text-gray-400 space-y-1">
                            <li><a href="#parana" className="hover:text-white transition-colors">Podologia no Paraná</a></li>
                            <li><a href="#rio-de-janeiro" className="hover:text-white transition-colors">Podologia no Rio de Janeiro</a></li>
                            <li><a href="#rio-grande-do-sul" className="hover:text-white transition-colors">Podologia no RS</a></li>
                            <li><a href="#goias" className="hover:text-white transition-colors">Podologia em Goiás</a></li>
                            <li><a href="#distrito-federal" className="hover:text-white transition-colors">Podologia no DF</a></li>
                        </ul>
                    </div>

                    {/* Legal & Social */}
                    <div className="flex flex-col items-center md:items-start">
                        <h5 className="text-lg font-bold text-white mb-3">Informações</h5>
                        <div className="flex flex-col space-y-2 mb-4">
                            <a href="#privacy-policy" className="text-sm text-gray-400 hover:text-white transition-colors">Política de Privacidade</a>
                            <a href="#terms-of-service" className="text-sm text-gray-400 hover:text-white transition-colors">Termos de Serviço</a>
                        </div>
                        <h5 className="text-sm font-bold text-white mb-2">Redes Sociais</h5>
                        <div className="flex space-x-4">
                            <a href="https://www.instagram.com/sandrabarretopodologa" target="_blank" rel="noopener noreferrer" aria-label="Instagram da Podologia Sandra Barreto" className="text-gray-400 hover:text-brand-primary transition-colors">
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.024.06 1.378.06 3.808s-.012 2.784-.06 3.808c-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.024.048-1.378.06-3.808.06s-2.784-.012-3.808-.06c-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.048-1.024-.06-1.378-.06-3.808s.012-2.784.06-3.808c.049-1.064.218 1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 016.343 2.525c.636-.247 1.363-.416 2.427-.465C9.795 2.013 10.148 2 12.315 2zm-1.002 6.363a4.902 4.902 0 100 9.804 4.902 4.902 0 000-9.804zM12 15.41a3.41 3.41 0 110-6.82 3.41 3.41 0 010 6.82zm5.438-8.132a1.23 1.23 0 100 2.46 1.23 1.23 0 000-2.46z" clipRule="evenodd" />
                                </svg>
                            </a>
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook da Podologia Sandra Barreto" className="text-gray-400 hover:text-brand-primary transition-colors">
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>
                
                <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500 flex flex-col md:flex-row justify-between items-center">
                    <p>&copy; {new Date().getFullYear()} Sandra Barreto. Todos os direitos reservados.</p>
                    <p className="mt-2 md:mt-0">Desenvolvido com tecnologia de ponta para sua saúde e beleza.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
