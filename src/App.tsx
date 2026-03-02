import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, UserCheck, LogIn, Store, UserPlus, QrCode, 
  Settings, LogOut, ChevronRight, ShoppingBag, Search, 
  TrendingUp, Globe, ArrowRight, ExternalLink, Menu, X,
  Sparkles, Newspaper
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { PRODUCTS } from './constants';
import { User, UserRole } from './types';
import { cn } from './lib/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [isAdult, setIsAdult] = useState<boolean | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'home' | 'products' | 'auth' | 'admin' | 'qr' | 'search' | 'trends' | 'collections' | 'about'>('home');
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'admin-create'>('login');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDataSaver, setIsDataSaver] = useState(false);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<string | null>(null);
  const [searchLinks, setSearchLinks] = useState<{uri: string, title: string}[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [localResults, setLocalResults] = useState<typeof PRODUCTS>([]);

  // Age Verification Screen
  if (isAdult === null) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-50 p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center space-y-8"
        >
          <div className="space-y-2">
            <h1 className="text-5xl font-serif italic tracking-tighter">Brazer Slim</h1>
            <p className="text-zinc-500 uppercase tracking-[0.3em] text-xs">Acesso Restrito</p>
          </div>
          
          <div className="p-8 border border-zinc-800 rounded-2xl bg-zinc-900/50 backdrop-blur-xl">
            <div className="w-32 h-32 mx-auto mb-6 overflow-hidden rounded-full border-2 border-zinc-700 bg-black flex items-center justify-center">
              <img 
                src="https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=400" 
                alt="Brazer Slim Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <h2 className="text-xl font-medium mb-2">Verificação de Idade</h2>
            <p className="text-zinc-400 text-sm mb-8">
              Este aplicativo contém conteúdo exclusivo para adultos. Você confirma ter mais de 18 anos?
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setIsAdult(true)}
                className="py-3 px-6 bg-white text-black rounded-full font-medium hover:bg-zinc-200 transition-colors"
              >
                Sim, tenho 18+
              </button>
              <button 
                onClick={() => window.location.href = "https://google.com"}
                className="py-3 px-6 border border-zinc-700 rounded-full font-medium hover:bg-zinc-800 transition-colors"
              >
                Não
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const handleLogout = () => {
    setUser(null);
    setView('home');
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    
    const role: UserRole = authMode === 'admin-create' ? 'admin' : 'customer';
    
    setUser({
      id: Math.random().toString(36).substr(2, 9),
      name: name || 'Usuário',
      email: email,
      role: role
    });
    setView('home');
  };

  const handleFashionSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchResult(null);
    setSearchLinks([]);
    
    // Local product search
    const filtered = PRODUCTS.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setLocalResults(filtered);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Pesquise sobre moda, tendências ou designers relacionados a: ${searchQuery}. Foque em informações de alta costura, boutique e o mercado de luxo.`,
        config: {
          systemInstruction: "Você é o Brazer Search, um motor de busca especializado exclusivamente em MODA DE LUXO, TENDÊNCIAS, DESIGNERS e BOUTIQUES. Se o usuário perguntar algo fora do mundo da moda, recuse educadamente e sugira temas fashion. Use sempre um tom sofisticado e editorial.",
          tools: [{ googleSearch: {} }],
        },
      });

      setSearchResult(response.text || "Nenhum resultado encontrado.");
      
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        const links = chunks
          .filter(c => c.web)
          .map(c => ({ uri: c.web!.uri, title: c.web!.title }));
        setSearchLinks(links);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResult("Ocorreu um erro na busca. Tente novamente.");
    } finally {
      setIsSearching(false);
    }
  };

  const NavItem = ({ target, label, icon: Icon }: { target: typeof view, label: string, icon: any }) => (
    <button 
      onClick={() => { setView(target); setIsMenuOpen(false); }}
      className={cn(
        "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300",
        view === target ? "bg-white text-black" : "text-zinc-400 hover:text-white hover:bg-white/5"
      )}
    >
      <Icon className="w-5 h-5" />
      <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-white selection:text-black flex">
      {/* Sidebar Navigation - The "Navigation Network" */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-black border-r border-white/5 transform transition-transform duration-500 ease-in-out md:relative md:translate-x-0",
        isMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col p-8">
          <div className="mb-12">
            <h1 className="text-3xl font-serif italic tracking-tighter">Brazer Slim</h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-[0.3em] mt-2">Maison de Mode</p>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto pr-2">
            <NavItem target="home" label="Início" icon={Globe} />
            <NavItem target="products" label="Boutique" icon={ShoppingBag} />
            <NavItem target="collections" label="Coleções" icon={Store} />
            <NavItem target="search" label="Brazer Search" icon={Search} />
            <NavItem target="trends" label="Tendências" icon={TrendingUp} />
            <NavItem target="about" label="Sobre a Maison" icon={Newspaper} />
            <NavItem target="qr" label="Acesso Digital" icon={QrCode} />
            {user?.role === 'admin' && (
              <NavItem target="admin" label="Gestão Admin" icon={Settings} />
            )}
            
            <div className="pt-4 mt-4 border-t border-white/5">
              <button 
                onClick={() => setIsDataSaver(!isDataSaver)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <div className="flex items-center space-x-3">
                  <Globe className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Modo Dados</span>
                </div>
                <div className={cn(
                  "w-8 h-4 rounded-full relative transition-colors",
                  isDataSaver ? "bg-emerald-500" : "bg-zinc-700"
                )}>
                  <div className={cn(
                    "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform",
                    isDataSaver ? "translate-x-4.5" : "translate-x-0.5"
                  )} />
                </div>
              </button>
            </div>
          </nav>

          <div className="mt-auto pt-8 border-t border-white/5">
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 px-4">
                  <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold">
                    {user.name[0]}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold truncate">{user.name}</p>
                    <p className="text-[9px] text-zinc-500 uppercase tracking-tighter">{user.role}</p>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 px-4 py-3 text-zinc-500 hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-[10px] uppercase tracking-widest font-bold">Sair</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => { setView('auth'); setAuthMode('login'); }}
                className="w-full py-4 bg-white text-black rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors"
              >
                Entrar na Maison
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Menu Toggle */}
      <button 
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="fixed top-6 right-6 z-50 p-3 bg-white text-black rounded-full md:hidden shadow-xl"
      >
        {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Main Content Area */}
      <main className="flex-1 min-h-screen relative overflow-x-hidden">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.section 
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-screen flex items-center justify-center p-6"
            >
              <div className="absolute inset-0 z-0">
                <img 
                  src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&q=80&w=2000" 
                  className="w-full h-full object-cover opacity-30 grayscale"
                  alt="Background"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
              </div>

              <div className="relative z-10 text-center space-y-12 max-w-4xl">
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-6"
                >
                  <h2 className="text-7xl md:text-[10rem] font-serif italic leading-none tracking-tighter">Brazer Slim</h2>
                  <div className="flex items-center justify-center space-x-4">
                    <div className="h-px w-12 bg-white/20" />
                    <p className="text-xs uppercase tracking-[0.5em] text-zinc-400 font-medium">Onde a Moda Encontra a Inteligência</p>
                    <div className="h-px w-12 bg-white/20" />
                  </div>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <button onClick={() => setView('products')} className="p-8 border border-white/10 rounded-3xl bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all group text-left">
                    <ShoppingBag className="w-6 h-6 mb-4 text-zinc-500 group-hover:text-white transition-colors" />
                    <h3 className="text-lg font-serif italic">Boutique Room</h3>
                    <p className="text-[10px] text-zinc-500 uppercase mt-2">Coleções Exclusivas</p>
                  </button>
                  <button onClick={() => setView('search')} className="p-8 border border-white/10 rounded-3xl bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all group text-left">
                    <Search className="w-6 h-6 mb-4 text-zinc-500 group-hover:text-white transition-colors" />
                    <h3 className="text-lg font-serif italic">Brazer Search</h3>
                    <p className="text-[10px] text-zinc-500 uppercase mt-2">Pesquisa Fashion AI</p>
                  </button>
                  <button onClick={() => setView('trends')} className="p-8 border border-white/10 rounded-3xl bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all group text-left">
                    <TrendingUp className="w-6 h-6 mb-4 text-zinc-500 group-hover:text-white transition-colors" />
                    <h3 className="text-lg font-serif italic">Global Trends</h3>
                    <p className="text-[10px] text-zinc-500 uppercase mt-2">Radar de Tendências</p>
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {view === 'search' && (
            <motion.section 
              key="search"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-5xl mx-auto px-6 py-24"
            >
              <div className="text-center mb-16 space-y-4">
                <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 mb-4">
                  <Sparkles className="w-3 h-3 text-zinc-400" />
                  <span className="text-[9px] uppercase tracking-widest font-bold">Powered by Brazer AI</span>
                </div>
                <h2 className="text-6xl font-serif italic">Brazer Search</h2>
                <p className="text-zinc-500 uppercase tracking-[0.3em] text-[10px]">O Google da Moda de Luxo</p>
              </div>

              <form onSubmit={handleFashionSearch} className="relative max-w-4xl mx-auto mb-20">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pesquise por tendências, designers ou produtos Brazer Slim..."
                  className="w-full bg-white/5 border border-white/10 rounded-full px-10 py-8 text-xl focus:outline-none focus:border-white/30 transition-all pr-24"
                />
                <button 
                  type="submit"
                  disabled={isSearching}
                  className="absolute right-4 top-4 bottom-4 px-8 bg-white text-black rounded-full hover:bg-zinc-200 transition-colors disabled:opacity-50 font-bold uppercase tracking-widest text-[10px]"
                >
                  {isSearching ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : "Buscar"}
                </button>
              </form>

              <div className="space-y-16">
                {localResults.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                  >
                    <h3 className="text-xs uppercase tracking-[0.3em] font-bold text-zinc-500 border-b border-white/5 pb-4">Produtos Encontrados</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {localResults.map(product => (
                        <div key={product.id} className="flex space-x-6 p-6 border border-white/5 rounded-3xl bg-white/5 group hover:bg-white/10 transition-colors">
                          <div className="w-32 h-40 overflow-hidden rounded-2xl flex-shrink-0">
                            <img 
                              src={isDataSaver ? `${product.image}&w=50&blur=20` : product.image} 
                              alt={product.name} 
                              className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="flex flex-col justify-center space-y-2">
                            <h4 className="text-xl font-serif italic">{product.name}</h4>
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{product.category}</p>
                            <p className="text-sm text-zinc-400 font-light line-clamp-2">{product.description}</p>
                            <p className="text-lg font-serif italic mt-2">R$ {product.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {searchResult && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-10 border border-white/10 rounded-[2rem] bg-zinc-900/30 backdrop-blur-xl"
                  >
                    <div className="prose prose-invert max-w-none text-zinc-300 leading-relaxed font-light">
                      <ReactMarkdown>{searchResult}</ReactMarkdown>
                    </div>

                    {searchLinks.length > 0 && (
                      <div className="mt-12 pt-8 border-t border-white/5">
                        <h4 className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-4">Fontes e Referências</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {searchLinks.map((link, i) => (
                            <a 
                              key={i} 
                              href={link.uri} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors group"
                            >
                              <span className="text-xs truncate mr-4">{link.title}</span>
                              <ExternalLink className="w-3 h-3 text-zinc-500 group-hover:text-white" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {!searchResult && !isSearching && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-50">
                    <div className="p-6 border border-dashed border-white/10 rounded-2xl">
                      <p className="text-[10px] uppercase tracking-widest font-bold mb-2">Sugestão</p>
                      <p className="text-sm italic">"Quais são as tendências da Paris Fashion Week 2026?"</p>
                    </div>
                    <div className="p-6 border border-dashed border-white/10 rounded-2xl">
                      <p className="text-[10px] uppercase tracking-widest font-bold mb-2">Sugestão</p>
                      <p className="text-sm italic">"História do corte slim fit na alfaiataria italiana"</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.section>
          )}

          {view === 'trends' && (
            <motion.section 
              key="trends"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-7xl mx-auto px-6 py-24"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
                <div className="space-y-4">
                  <h2 className="text-6xl font-serif italic">Radar de Tendências</h2>
                  <p className="text-zinc-500 uppercase tracking-[0.3em] text-[10px]">Insights Globais em Tempo Real</p>
                </div>
                <div className="flex items-center space-x-2 text-emerald-400">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-[10px] uppercase tracking-widest font-bold">Live Feed</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  {[
                    {
                      title: "O Renascimento do Minimalismo Estruturado",
                      source: "Vogue Intelligence",
                      time: "2h atrás",
                      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=1000"
                    },
                    {
                      title: "Sustentabilidade: O Novo Padrão do Luxo",
                      source: "Business of Fashion",
                      time: "5h atrás",
                      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1000"
                    }
                  ].map((news, i) => (
                    <div key={i} className="group cursor-pointer overflow-hidden rounded-[2.5rem] bg-zinc-900/20 border border-white/5 flex flex-col md:flex-row">
                      <div className="md:w-1/3 aspect-square md:aspect-auto overflow-hidden">
                        <img src={news.image} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" alt={news.title} referrerPolicy="no-referrer" />
                      </div>
                      <div className="p-10 flex-1 flex flex-col justify-center">
                        <div className="flex items-center space-x-3 mb-4">
                          <span className="text-[9px] uppercase tracking-widest font-bold px-2 py-1 bg-white/5 rounded-md border border-white/10">{news.source}</span>
                          <span className="text-[9px] text-zinc-500 uppercase tracking-widest">{news.time}</span>
                        </div>
                        <h3 className="text-3xl font-serif italic mb-6 leading-tight">{news.title}</h3>
                        <button className="flex items-center space-x-2 text-[10px] uppercase tracking-widest font-bold text-zinc-400 group-hover:text-white transition-colors">
                          <span>Ler Análise Completa</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-8">
                  <div className="p-8 border border-white/10 rounded-[2rem] bg-white/5">
                    <h4 className="text-xs uppercase tracking-widest font-bold mb-6 flex items-center space-x-2">
                      <Newspaper className="w-4 h-4" />
                      <span>Top Designers 2026</span>
                    </h4>
                    <div className="space-y-6">
                      {['Alessandro Michele', 'Daniel Lee', 'Phoebe Philo', 'Simon Porte Jacquemus'].map((name, i) => (
                        <div key={i} className="flex items-center justify-between group cursor-pointer">
                          <span className="text-sm font-light text-zinc-400 group-hover:text-white transition-colors">{name}</span>
                          <span className="text-[9px] text-zinc-600">+{20 - i}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-8 border border-white/10 rounded-[2rem] bg-gradient-to-br from-zinc-900 to-black">
                    <h4 className="text-xs uppercase tracking-widest font-bold mb-4">Brazer Insight</h4>
                    <p className="text-sm font-light text-zinc-400 leading-relaxed mb-6 italic">
                      "Observamos um aumento de 45% na busca por tecidos tecnológicos que mimetizam texturas naturais na última semana."
                    </p>
                    <div className="flex -space-x-2">
                      {[1,2,3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-black bg-zinc-800" />
                      ))}
                      <div className="w-8 h-8 rounded-full border-2 border-black bg-white text-black flex items-center justify-center text-[8px] font-bold">+12</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {view === 'collections' && (
            <motion.section 
              key="collections"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-7xl mx-auto px-6 py-24"
            >
              <div className="space-y-16">
                <div className="text-center space-y-4">
                  <h2 className="text-6xl font-serif italic">Nossas Coleções</h2>
                  <p className="text-zinc-500 uppercase tracking-[0.3em] text-[10px]">Curadoria Temática Brazer Slim</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {[
                    { title: "L'été Doré", desc: "A leveza do linho com o brilho do sol.", img: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=1000" },
                    { title: "Noir Absolu", desc: "A elegância atemporal do preto profundo.", img: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=1000" },
                    { title: "Heritage", desc: "O resgate da alfaiataria clássica italiana.", img: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=1000" },
                    { title: "Avant-Garde", desc: "O futuro da moda em tecidos tecnológicos.", img: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=1000" }
                  ].map((col, i) => (
                    <div key={i} className="relative aspect-video overflow-hidden rounded-[2.5rem] group cursor-pointer">
                      <img src={isDataSaver ? `${col.img}&w=100&blur=10` : col.img} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-110" alt={col.title} referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-12 translate-y-4 group-hover:translate-y-0 transition-transform">
                        <h3 className="text-4xl font-serif italic text-white mb-2">{col.title}</h3>
                        <p className="text-zinc-300 text-sm font-light opacity-0 group-hover:opacity-100 transition-opacity">{col.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.section>
          )}

          {view === 'about' && (
            <motion.section 
              key="about"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto px-6 py-24"
            >
              <div className="space-y-16 text-center">
                <div className="space-y-4">
                  <h2 className="text-6xl font-serif italic">Sobre a Maison</h2>
                  <p className="text-zinc-500 uppercase tracking-[0.3em] text-[10px]">Nossa História e Valores</p>
                </div>

                <div className="prose prose-invert max-w-none text-zinc-400 font-light leading-loose space-y-8 text-lg">
                  <p>
                    Fundada em 2024, a Brazer Slim nasceu do desejo de unir a tradição da alfaiataria clássica com a inovação tecnológica da era digital. Nossa missão é proporcionar não apenas vestuário, mas uma experiência de identidade e poder.
                  </p>
                  <p>
                    Cada peça em nossa boutique é selecionada através de um rigoroso processo de curadoria, priorizando tecidos sustentáveis, produtores éticos e design que desafia o tempo.
                  </p>
                  <div className="grid grid-cols-3 gap-8 py-12">
                    <div>
                      <p className="text-3xl font-serif italic text-white">100%</p>
                      <p className="text-[9px] uppercase tracking-widest mt-2">Sustentável</p>
                    </div>
                    <div>
                      <p className="text-3xl font-serif italic text-white">Exclusivo</p>
                      <p className="text-[9px] uppercase tracking-widest mt-2">Acesso Restrito</p>
                    </div>
                    <div>
                      <p className="text-3xl font-serif italic text-white">Global</p>
                      <p className="text-[9px] uppercase tracking-widest mt-2">Curadoria Mundial</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {view === 'products' && (
            <motion.section 
              key="products"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-7xl mx-auto px-6 py-24"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                <div className="space-y-4">
                  <h2 className="text-6xl font-serif italic leading-none">Boutique Room</h2>
                  <p className="text-zinc-500 uppercase tracking-[0.3em] text-[10px]">Curadoria Brazer Slim 2026</p>
                </div>
                <div className="flex space-x-6 text-[10px] uppercase tracking-widest font-bold">
                  <button className="pb-2 border-b-2 border-white">Todos</button>
                  <button className="pb-2 border-b-2 border-transparent text-zinc-500 hover:text-white transition-colors">Vestidos</button>
                  <button className="pb-2 border-b-2 border-transparent text-zinc-500 hover:text-white transition-colors">Alfaiataria</button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-20">
                {PRODUCTS.map((product, idx) => (
                  <motion.div 
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group cursor-pointer"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900 rounded-[2rem] mb-8">
                      <img 
                        src={isDataSaver ? `${product.image}&w=100&blur=10` : product.image} 
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 grayscale group-hover:grayscale-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                        <button className="bg-white text-black p-5 rounded-full scale-0 group-hover:scale-100 transition-transform duration-500">
                          <ShoppingBag className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-start px-2">
                      <div className="space-y-1">
                        <h3 className="text-xl font-medium">{product.name}</h3>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em]">{product.category}</p>
                      </div>
                      <p className="font-serif italic text-2xl">R$ {product.price}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {view === 'auth' && (
            <motion.section 
              key="auth"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md mx-auto px-6 py-24"
            >
              <div className="p-12 border border-white/10 rounded-[3rem] bg-zinc-900/30 backdrop-blur-2xl">
                <div className="text-center mb-12">
                  <h2 className="text-4xl font-serif italic mb-3">
                    {authMode === 'login' ? 'Bem-vindo' : authMode === 'register' ? 'Criar Conta' : 'Conta Admin'}
                  </h2>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em]">
                    {authMode === 'admin-create' ? 'Gestão de Luxo sem Taxas' : 'Acesso Exclusivo Brazer Slim'}
                  </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-6">
                  {(authMode === 'register' || authMode === 'admin-create') && (
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-zinc-500 ml-6">Nome Completo</label>
                      <input 
                        name="name"
                        required
                        type="text" 
                        className="w-full bg-white/5 border border-white/10 rounded-full px-8 py-5 focus:outline-none focus:border-white/30 transition-colors"
                        placeholder="Seu nome"
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 ml-6">E-mail</label>
                    <input 
                      name="email"
                      required
                      type="email" 
                      className="w-full bg-white/5 border border-white/10 rounded-full px-8 py-5 focus:outline-none focus:border-white/30 transition-colors"
                      placeholder="seu@email.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 ml-6">Senha</label>
                    <input 
                      required
                      type="password" 
                      className="w-full bg-white/5 border border-white/10 rounded-full px-8 py-5 focus:outline-none focus:border-white/30 transition-colors"
                      placeholder="••••••••"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-5 bg-white text-black rounded-full font-bold uppercase tracking-widest text-[10px] hover:bg-zinc-200 transition-colors mt-6"
                  >
                    {authMode === 'login' ? 'Entrar na Maison' : authMode === 'register' ? 'Criar Perfil' : 'Ativar Admin'}
                  </button>
                </form>

                <div className="mt-10 text-center space-y-4">
                  {authMode === 'login' ? (
                    <>
                      <button 
                        onClick={() => setAuthMode('register')}
                        className="text-[10px] uppercase tracking-widest text-zinc-500 hover:text-white transition-colors"
                      >
                        Não tem conta? Cadastre-se
                      </button>
                      <div className="h-px bg-white/5 w-full" />
                      <button 
                        onClick={() => setAuthMode('admin-create')}
                        className="text-[10px] uppercase tracking-widest text-zinc-500 hover:text-white transition-colors block mx-auto"
                      >
                        Acesso Administrativo
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={() => setAuthMode('login')}
                      className="text-[10px] uppercase tracking-widest text-zinc-500 hover:text-white transition-colors"
                    >
                      Já tem conta? Entre aqui
                    </button>
                  )}
                </div>
              </div>
            </motion.section>
          )}

          {view === 'admin' && user?.role === 'admin' && (
            <motion.section 
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-6 py-24"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                <div className="lg:col-span-2 space-y-16">
                  <div className="space-y-4">
                    <h2 className="text-6xl font-serif italic leading-none">Gestão da Maison</h2>
                    <p className="text-zinc-500 uppercase tracking-[0.3em] text-[10px]">Administrador: {user.name}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="p-10 border border-white/10 rounded-[2.5rem] bg-zinc-900/20">
                      <Store className="w-8 h-8 mb-6 text-zinc-500" />
                      <h3 className="text-xl font-medium mb-2">Vendas Totais</h3>
                      <p className="text-4xl font-serif italic">R$ 124.800</p>
                    </div>
                    <div className="p-10 border border-white/10 rounded-[2.5rem] bg-zinc-900/20">
                      <UserCheck className="w-8 h-8 mb-6 text-zinc-500" />
                      <h3 className="text-xl font-medium mb-2">Membros Ativos</h3>
                      <p className="text-4xl font-serif italic">1.240</p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <h3 className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">Controle de Inventário</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button className="flex items-center justify-between p-8 border border-white/10 rounded-3xl hover:bg-white/5 transition-all group">
                        <span className="text-sm font-medium">Novo Produto</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                      <button className="flex items-center justify-between p-8 border border-white/10 rounded-3xl hover:bg-white/5 transition-all group">
                        <span className="text-sm font-medium">Relatório de Tendências</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="p-10 border border-white/10 rounded-[3rem] bg-zinc-900/50 backdrop-blur-xl">
                    <h3 className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-8">Status da Conta</h3>
                    <div className="space-y-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center">
                          <Settings className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="text-sm font-bold">{user.name}</p>
                          <p className="text-[9px] text-emerald-400 uppercase tracking-widest font-bold">Verificado</p>
                        </div>
                      </div>
                      <div className="h-px bg-white/5" />
                      <div className="space-y-4">
                        <div className="flex justify-between text-[10px] uppercase tracking-widest">
                          <span className="text-zinc-500">Taxas de Transação</span>
                          <span className="text-emerald-400">0% (Isento)</span>
                        </div>
                        <div className="flex justify-between text-[10px] uppercase tracking-widest">
                          <span className="text-zinc-500">Acesso API</span>
                          <span className="text-white">Ilimitado</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {view === 'qr' && (
            <motion.section 
              key="qr"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-md mx-auto px-6 py-24 text-center"
            >
              <div className="space-y-12">
                <div className="space-y-4">
                  <h2 className="text-6xl font-serif italic">Acesso Maison</h2>
                  <p className="text-zinc-500 uppercase tracking-[0.3em] text-[10px]">Convite Digital Brazer Slim</p>
                </div>

                <div className="p-16 bg-white rounded-[3rem] inline-block shadow-2xl shadow-white/5">
                  <QRCodeSVG 
                    value={window.location.href} 
                    size={240}
                    level="H"
                    includeMargin={false}
                  />
                </div>

                <div className="space-y-6 max-w-xs mx-auto">
                  <p className="text-xs text-zinc-400 leading-relaxed font-light">
                    Este código garante acesso imediato à nossa rede privada de moda. Compartilhe apenas com convidados selecionados.
                  </p>
                  <div className="flex items-center justify-center space-x-3 text-zinc-500">
                    <QrCode className="w-5 h-5" />
                    <span className="text-[10px] uppercase tracking-widest font-bold">Token de Acesso Ativo</span>
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
