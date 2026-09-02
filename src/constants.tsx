
import React from 'react';
import { Service, Review, FAQItem, BlogPost, PricingItem } from './types';

// Icons
export const FootIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.5 5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5S9 9.33 9 8.5 9.67 7 10.5 7zm3 0c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zm-6 6c0 3.31 2.69 6 6 6s6-2.69 6-6H7.5z" />
    </svg>
);

export const NailIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12.25 2.75a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zM12.25 21.25a.75.75 0 00-1.5 0v-1.5a.75.75 0 001.5 0v1.5zM3 13a.75.75 0 00-.75.75h1.5A.75.75 0 003 13zm18 0a.75.75 0 00-.75.75h1.5a.75.75 0 00-.75-.75z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 5.25a.75.75 0 00-.75.75v12a.75.75 0 001.5 0v-12A.75.75 0 0012 5.25zM4.5 12a.75.75 0 00-.75.75h12a.75.75 0 000-1.5H4.5a.75.75 0 00-.75.75z" />
        <path d="M16 3.75a3.25 3.25 0 00-6.5 0V12h6.5V3.75z" />
    </svg>
);


export const DiabeticFootIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.016V12a.016.016 0 100 0z" />
    </svg>
);

export const IngrownNailIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth={1.5} opacity={0.6} />
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.5 15.5l-4-4" stroke="red" strokeWidth={2.5}/>
    </svg>
);


export const NailBraceIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 19h16" />
    </svg>
);

export const ReflexologyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 15s1.5-2 5-2 5 2 5 2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 11.5c.5.5 1.5.5 2 0" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 11.5c.5.5 1.5.5 2 0" />
    </svg>
);


export const OrthoticsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6.24a3.24 3.24 0 013.24-3.24h0A3.24 3.24 0 0115.48 6.24V19" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 19h7.5" />
    </svg>
);

export const PolishIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
    </svg>
);

export const HandIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

// Services Data (Updated to include Manicure on Homepage)
export const SERVICES_DATA: Service[] = [
    {
        icon: <IngrownNailIcon />,
        title: "Tratamento de Unha Encravada",
        description: "Alívio imediato da dor e inflamação com técnicas modernas e seguras. Atendimento de emergência para infecções (onicocriptose)."
    },
    {
        icon: <NailIcon />,
        title: "Tratamento de Micoses e Onicomicose",
        description: "Soluções eficazes com laserterapia e medicamentos para fungos nas unhas (Onicomicose) e frieiras, restaurando a saúde e estética."
    },
    {
        icon: <FootIcon />,
        title: "Verruga Plantar (Olho de Peixe / HPV)",
        description: "Tratamento seguro e preciso para eliminação de verrugas plantares causadas pelo papilomavírus (HPV), cessando a proliferação viral e a dor ao pisar."
    },
    {
        icon: <NailBraceIcon />,
        title: "Órtese Ungueal (Correção)",
        description: "Aplicação de aparelho corretivo para prevenir o encravamento recorrente da unha, reeducando seu crescimento de forma indolor."
    },
    {
        icon: <DiabeticFootIcon />,
        title: "Cuidado para Pés Diabéticos",
        description: "Atendimento especializado e preventivo para pés de pessoas com diabetes, evitando complicações e preservando a sensibilidade."
    },
    {
        icon: <ReflexologyIcon />,
        title: "Reflexologia Podal",
        description: "Terapia de massagem que aplica pressão em pontos específicos dos pés para promover relaxamento, alívio de tensões e bem-estar geral."
    },
];

export const MANICURE_SERVICES_DATA: Service[] = [
    {
        icon: <PolishIcon />,
        title: "Manicure Clássica",
        description: "Cutilagem detalhada e esmaltação tradicional com materiais 100% esterilizados em autoclave, ideal para clientes em Moema e Campo Belo."
    },
    {
        icon: <NailIcon />,
        title: "Esmaltação em Gel",
        description: "Durabilidade superior e brilho intenso. A escolha preferida para quem busca unhas perfeitas por semanas na Zona Sul de SP."
    },
    {
        icon: <HandIcon />,
        title: "Blindagem de Unhas",
        description: "Reforço estrutural para unhas naturais, prevenindo quebras e descamações. Técnica avançada disponível no Brooklin."
    },
    {
        icon: <OrthoticsIcon />,
        title: "SPA das Mãos e Pés",
        description: "Esfoliação, hidratação profunda e massagem relaxante para renovar a pele e o bem-estar."
    }
];

export const PODIATRY_PRICING_DATA: PricingItem[] = [
    { treatment: "Podologia Tradicional (Completa)", indication: "Corte técnico, desbaste de calos, hidratação.", price: "R$ 120,00 - R$ 150,00" },
    { treatment: "Tratamento de Unha Encravada", indication: "Remoção de espícula (canto de unha) com curativo.", price: "R$ 150,00 - R$ 220,00" },
    { treatment: "Pé Diabético (Preventivo)", indication: "Avaliação de sensibilidade e corte seguro.", price: "R$ 130,00 - R$ 160,00" },
    { treatment: "Tratamento de Verruga Plantar", indication: "Sessão de cauterização (Olho de Peixe).", price: "A partir de R$ 100,00" },
    { treatment: "Órtese para Correção (Unidade)", indication: "Aplicação de fibra/botão para correção ungueal.", price: "R$ 80,00 - R$ 120,00" },
    { treatment: "Laserterapia (Sessão)", indication: "Para micoses, cicatrização e inflamações.", price: "R$ 60,00 - R$ 90,00" }
];

export const MANICURE_PRICING_DATA: PricingItem[] = [
    { treatment: "Manicure Tradicional", indication: "Cutilagem e Esmaltação Nacional/Importada", price: "R$ 45,00" },
    { treatment: "Pedicure Tradicional", indication: "Cutilagem e Esmaltação", price: "R$ 55,00" },
    { treatment: "Pé e Mão (Combo)", indication: "Serviço completo tradicional", price: "R$ 90,00" },
    { treatment: "Esmaltação em Gel (Mãos)", indication: "Alta durabilidade (sem cutilagem)", price: "R$ 80,00" },
    { treatment: "Manicure + Esmaltação em Gel", indication: "Serviço completo com Gel", price: "R$ 110,00" },
    { treatment: "Blindagem (Banho de Gel)", indication: "Proteção para unha natural", price: "R$ 120,00" },
    { treatment: "SPA dos Pés", indication: "Esfoliação + Hidratação + Massagem", price: "R$ 60,00" },
];

// Reviews Data from Google
export const REVIEWS_DATA: Review[] = [
    {
        quote: "Super atenciosa, educada e pontual! Meus pés estão renovados! Recomendo de olhos fechados!",
        author: "Gabi Alves",
        rating: 5,
    },
    {
        quote: "Atendimento maravilhoso, a Sandra é muito atenciosa e uma excelente profissional!",
        author: "Ana Flavia",
        rating: 5,
    },
    {
        quote: "Ótima profissional, super atenciosa, preço justo e o consultório é um ambiente extremamente agradável. Recomendo muito!",
        author: "Lucas M.",
        rating: 5,
    },
    {
        quote: "Excelente profissional! Atenciosa, delicada e cuidadosa. Nota 10!",
        author: "Marcia Galdino Pereira",
        rating: 5,
    },
    {
        quote: "Sandra é uma profissional excelente, muito atenciosa e cuidadosa. O espaço é muito agradável e de fácil acesso. Recomendo muito!",
        author: "Silvia Barreto",
        rating: 5,
    },
    {
        quote: "Atendimento impecável! Profissional qualificada e muito simpática! Recomendo!",
        author: "Carolina Vitas",
        rating: 5,
    }
];

// FAQ Data
export const FAQ_DATA: FAQItem[] = [
    {
        question: "Onde encontrar uma podóloga perto de mim em Campo Belo e Zona Sul de SP?",
        answer: "A clínica da Dra. Sandra Barreto está situada no Campo Belo, na Rua Vieira de Morais, 1466 (CEP 04617-005). Possui localização privilegiada a menos de 800m do coração do bairro e a poucos minutos de Moema, Brooklin, Vila Olímpia e Itaim Bibi, com fácil estacionamento e acesso."
    },
    {
        question: "A Dra. Sandra Barreto realiza atendimento de podologia a domicílio perto de mim?",
        answer: "Sim! Oferecemos podologia domiciliar (home care) em toda a Zona Sul de SP (Campo Belo, Moema, Brooklin, etc.). É o serviço ideal para idosos, pessoas com mobilidade reduzida, pacientes acamados ou quem deseja o conforto de ser atendido em casa com materiais 100% esterilizados em autoclave."
    },
    {
        question: "A clínica está aberta agora? Como funciona o atendimento de emergência ou no sábado?",
        answer: "Nosso horário de funcionamento é de segunda a sexta-feira das 08:00 às 19:00 e aos sábados das 08:00 às 14:00. Para casos agudos de dor (unha encravada com pus, inflamação severa), disponibilizamos encaixes rápidos de urgência diretamente pelo WhatsApp (11) 95285-1860."
    },
    {
        question: "O tratamento de unha encravada dói?",
        answer: "Não! Utilizamos técnicas clínicas especializadas, instrumentais cirúrgicos finos e procedimentos indolores que promovem o alívio imediato da dor e da pressão provocada pela espícula (canto da unha)."
    },
    {
        question: "A clínica atende em um raio de até 800m no Campo Belo?",
        answer: "Sim! Se você está em um raio de até 800 metros ou alguns minutos de caminhada da Rua Vieira de Morais, você chega à clínica rapidamente. Também atendemos toda a vizinhança de Moema e Brooklin com facilidade."
    },
    {
        question: "Qual a diferença entre o trabalho do podólogo e da pedicure?",
        answer: "A pedicure realiza um trabalho estético de corte e esmaltação. O podólogo é um profissional da área da saúde, capacitado para diagnosticar e tratar afecções e patologias dos pés (unhas encravadas, calos profundos, micoses com laserterapia, verrugas plantares causadas pelo vírus HPV e cuidados preventivos para pés diabéticos)."
    },
    {
        question: "Como agendar uma consulta com a Dra. Sandra Barreto?",
        answer: "O agendamento é 100% direto e sem burocracia via WhatsApp no número (11) 95285-1860. Você conversa diretamente com nossa equipe para tirar dúvidas sobre seu caso e reservar seu horário no consultório ou a domicílio."
    }
];

export const MANICURE_FAQ_DATA: FAQItem[] = [
    {
        question: "Os materiais de manicure são esterilizados?",
        answer: "Sim, absolutamente todos os nossos alicates e espátulas passam por um rigoroso processo de esterilização em Autoclave, o mesmo padrão utilizado em procedimentos cirúrgicos. Sua saúde e segurança são nossa prioridade."
    },
    {
        question: "Vocês fazem esmaltação em gel e blindagem?",
        answer: "Sim! Oferecemos Esmaltação em Gel (que dura até 20 dias) e Blindagem (Banho de Gel) para fortalecer suas unhas naturais. Utilizamos produtos de alta qualidade para garantir durabilidade e brilho."
    },
    {
        question: "Onde vocês estão localizados em São Paulo?",
        answer: "Estamos no coração do Campo Belo (Rua Vieira de Morais, 1466), com fácil acesso para quem vem de Moema, Brooklin, Itaim Bibi e Vila Olímpia."
    },
    {
        question: "Preciso agendar horário para manicure?",
        answer: "Sim, trabalhamos com agendamento prévio para garantir um atendimento pontual e exclusivo, sem espera. Você pode agendar facilmente pelo WhatsApp."
    }
];

// Blog Posts Data
export const BLOG_POSTS_DATA: BlogPost[] = [
    {
        id: '5',
        title: 'Qual a diferença entre podologia e pedicure?',
        content: 'Muitas pessoas têm dúvidas sobre a diferença entre o trabalho da pedicure e do podólogo. A pedicure realiza o embelezamento dos pés, cuidando da estética, como cutilagem e esmaltação. Já o podólogo é um profissional da saúde, capacitado e focado no tratamento de afecções e patologias. O podólogo trata unhas encravadas (onicocriptose), infecções fúngicas (onicomicose), calos, verrugas plantares e cuida de pés diabéticos, utilizando materiais rigorosamente esterilizados em autoclave e conhecimentos anatômicos.',
        imageUrl: 'https://images.unsplash.com/photo-1519014816548-bf5fe059e98b?auto=format&fit=crop&q=80',
        date: '10 de Julho, 2026',
        excerpt: 'Descubra por que a podologia vai muito além da estética e quando você deve procurar um profissional de saúde em vez de um salão de beleza.',
        author: 'Dra. Sandra Barreto',
        authorRole: 'Podóloga Clínica'
    },
    {
        id: '4',
        title: 'Por que não devo tentar desencravar a unha em casa?',
        content: 'Um dos maiores erros é tentar tratar uma unha encravada (onicocriptose) em casa ou com instrumentos não esterilizados. Isso pode piorar a situação, causar infecções graves e muita dor. O podólogo utiliza instrumentos cirúrgicos específicos e técnicas indolores para a remoção da espícula (canto de unha), realizando curativos e, se necessário, aplicando órteses para reeducar o crescimento da unha sem sofrimento.',
        imageUrl: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71c9?auto=format&fit=crop&q=80',
        date: '28 de Junho, 2026',
        excerpt: 'Entenda os riscos de tentar resolver unhas encravadas por conta própria e como a podologia clínica resolve o problema sem dor.',
        author: 'Dra. Sandra Barreto',
        authorRole: 'Podóloga Clínica'
    },
    {
        id: '3',
        title: 'O que é verruga plantar (olho de peixe) e como tratar?',
        content: 'A verruga plantar, popularmente conhecida como "olho de peixe", é uma lesão causada pelo papilomavírus humano (HPV). Ao pisar, a verruga é pressionada para dentro da pele, causando muita dor, semelhante a pisar em um prego. O tratamento requer a intervenção de um podólogo, que utiliza métodos como a cauterização e laserterapia para eliminar a virose e estimular a renovação do tecido, garantindo a cicatrização completa.',
        imageUrl: 'https://images.unsplash.com/photo-1585435421671-0c16764628ce?auto=format&fit=crop&q=80',
        date: '15 de Junho, 2026',
        excerpt: 'Sente dor ao pisar? Pode ser uma verruga plantar. Saiba mais sobre essa virose e como eliminá-la de forma segura no consultório.',
        author: 'Dra. Sandra Barreto',
        authorRole: 'Podóloga Clínica'
    },
    {
        id: '2',
        title: 'Pé Diabético: Quais são os cuidados essenciais?',
        content: 'Pacientes com diabetes correm o risco de desenvolver neuropatia (perda de sensibilidade) e problemas de circulação, tornando os pés altamente vulneráveis. Pequenos machucados podem virar úlceras graves. Por isso, as unhas devem ser cortadas por um podólogo especializado. Nunca se deve andar descalço, os pés devem ser inspecionados diariamente e hidratados (evitando o meio dos dedos). O acompanhamento preventivo com a podóloga salva membros de amputações.',
        imageUrl: 'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&q=80',
        date: '05 de Maio, 2026',
        excerpt: 'A podologia preventiva é fundamental para diabéticos. Conheça as rotinas essenciais para proteger seus pés contra complicações.',
        author: 'Dra. Sandra Barreto',
        authorRole: 'Podóloga Clínica'
    },
    {
        id: '1',
        title: 'Como funciona o tratamento a laser para micose de unha?',
        content: 'A onicomicose (micose de unha) é teimosa e os tratamentos caseiros não funcionam. Na podologia clínica, associamos a limpeza da unha (desbaste para retirar a parte fungada) com a laserterapia. O laser ajuda a combater o fungo de forma rápida e segura e acelera o crescimento saudável da unha nova. É um tratamento altamente eficaz que traz resultados muito superiores ao uso isolado de esmaltes.',
        imageUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80',
        date: '20 de Abril, 2026',
        excerpt: 'Descubra a tecnologia por trás do tratamento de micoses de unha com laserterapia e recupere a saúde e beleza dos seus pés.',
        author: 'Dra. Sandra Barreto',
        authorRole: 'Podóloga Clínica'
    }
];
