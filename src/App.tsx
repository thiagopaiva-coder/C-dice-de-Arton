/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User as UserType, FichaPersonagem, Campanha, AcervoItem, SystemLog, UserRole 
} from './types';
import { 
  INITIAL_FICHAS, INITIAL_CAMPANHAS, INITIAL_LOGS, ACERVO_OFICIAL, TEST_USERS 
} from './data/db';
import LandingPage from './components/LandingPage';
import LoginForm from './components/LoginForm';
import AcervoBrowser from './components/AcervoBrowser';
import SheetCreator from './components/SheetCreator';
import FichasList from './components/FichasList';
import CampaignsView from './components/CampaignsView';
import CuratorView from './components/CuratorView';
import AdminPanel from './components/AdminPanel';
import CommandPalette from './components/CommandPalette';
import { 
  Search, BookOpen, Star, Sparkles, Award, Zap, Compass, 
  Shield, AlertTriangle, ShieldCheck, User, LogOut, Terminal, 
  Sliders, MessageSquare, Swords, Eye, Heart
} from 'lucide-react';

export default function App() {
  
  // --- Core Persistent State loaders ---
  const [currentUser, setCurrentUser] = useState<UserType | null>(() => {
    try {
      const saved = localStorage.getItem('codice_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [fichas, setFichas] = useState<FichaPersonagem[]>(() => {
    try {
      const saved = localStorage.getItem('codice_fichas');
      return saved ? JSON.parse(saved) : INITIAL_FICHAS;
    } catch {
      return INITIAL_FICHAS;
    }
  });

  const [campanhas, setCampanhas] = useState<Campanha[]>(() => {
    try {
      const saved = localStorage.getItem('codice_campanhas');
      return saved ? JSON.parse(saved) : INITIAL_CAMPANHAS;
    } catch {
      return INITIAL_CAMPANHAS;
    }
  });

  const [homebrewItems, setHomebrewItems] = useState<AcervoItem[]>(() => {
    try {
      const saved = localStorage.getItem('codice_homebrew');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [logs, setLogs] = useState<SystemLog[]>(() => {
    try {
      const saved = localStorage.getItem('codice_logs');
      return saved ? JSON.parse(saved) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  });

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('codice_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // --- UI Routing and Navigation states ---
  const [activeView, setActiveView] = useState<'landing' | 'acervo' | 'fichas' | 'campanhas' | 'curator' | 'admin' | 'ficha-editor'>('landing');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isCmdPaletteOpen, setIsCmdPaletteOpen] = useState(false);
  const [activeFichaForEditing, setActiveFichaForEditing] = useState<FichaPersonagem | null>(null);

  // Global details modal overlay state
  const [globalDetailItem, setGlobalDetailItem] = useState<AcervoItem | null>(null);

  // --- Side Effects for LocalStorage ---
  useEffect(() => {
    localStorage.setItem('codice_user', currentUser ? JSON.stringify(currentUser) : '');
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('codice_fichas', JSON.stringify(fichas));
  }, [fichas]);

  useEffect(() => {
    localStorage.setItem('codice_campanhas', JSON.stringify(campanhas));
  }, [campanhas]);

  useEffect(() => {
    localStorage.setItem('codice_homebrew', JSON.stringify(homebrewItems));
  }, [homebrewItems]);

  useEffect(() => {
    localStorage.setItem('codice_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('codice_favorites', JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  // --- Keyboard shortcut listener (Ctrl+Space / Ctrl+K / Cmd+K) ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl + Space
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        setIsCmdPaletteOpen(prev => !prev);
      }
      // Ctrl/Cmd + K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCmdPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // --- Log actions helper ---
  const addSystemLog = (action: string, details: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const userEmail = currentUser?.email || 'visitante';
    const newLog: SystemLog = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
      timestamp: new Date().toLocaleString('pt-BR'),
      user: userEmail,
      action,
      details,
      type
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // --- User and Role handlers ---
  const handleLoginSuccess = (user: UserType) => {
    setCurrentUser(user);
    setIsLoginOpen(false);
    addSystemLog('Login efetuado', `Acessou como ${user.name} (${user.role})`, 'success');
    setActiveView('fichas');
  };

  const handleLogout = () => {
    addSystemLog('Logoff efetuado', `Usuário ${currentUser?.name} deslogou`, 'info');
    setCurrentUser(null);
    setActiveView('landing');
  };

  // --- Ficha sheet handlers ---
  const handleSaveFicha = (ficha: FichaPersonagem) => {
    setFichas(prev => {
      const idx = prev.findIndex(f => f.id === ficha.id);
      if (idx >= 0) {
        // Edit existing
        const copy = [...prev];
        copy[idx] = ficha;
        addSystemLog('Edição de Ficha', `Personagem "${ficha.name}" nível ${ficha.level} editado`, 'success');
        return copy;
      } else {
        // Create new
        addSystemLog('Criação de Ficha', `Novo personagem "${ficha.name}" nível ${ficha.level} criado`, 'success');
        return [...prev, ficha];
      }
    });

    setActiveView('fichas');
    setActiveFichaForEditing(null);
  };

  const handleDuplicateFicha = (ficha: FichaPersonagem) => {
    const duplicated: FichaPersonagem = {
      ...ficha,
      id: 'ficha_' + Date.now(),
      name: `${ficha.name} (Cópia)`,
      createdAt: new Date().toISOString()
    };
    setFichas(prev => [...prev, duplicated]);
    addSystemLog('Duplicação de Ficha', `Cópia criada de "${ficha.name}"`, 'info');
  };

  const handleDeleteFicha = (id: string) => {
    const found = fichas.find(f => f.id === id);
    if (found) {
      if (confirm(`Deseja realmente apagar a ficha de ${found.name}?`)) {
        setFichas(prev => prev.filter(f => f.id !== id));
        addSystemLog('Exclusão de Ficha', `Apagou ficha de "${found.name}"`, 'warning');
      }
    }
  };

  // --- Campaign handlers ---
  const handleCreateCampaign = (camp: Campanha) => {
    setCampanhas(prev => [...prev, camp]);
    addSystemLog('Nova Campanha', `Campanha "${camp.name}" criada (Código: ${camp.code})`, 'success');
  };

  const handleAddCampaignNote = (campId: string, noteText: string) => {
    setCampanhas(prev => prev.map(c => {
      if (c.id === campId) {
        return {
          ...c,
          notes: [noteText, ...c.notes]
        };
      }
      return c;
    }));
    addSystemLog('Nota de Campanha', `Adicionou anotação de diário à mesa`, 'info');
  };

  const handleCreateHomebrew = (item: AcervoItem) => {
    setHomebrewItems(prev => [...prev, item]);
    addSystemLog('Homebrew Criado', `Forjou item customizado "${item.name}" na mesa`, 'success');
  };

  // --- Curator handlers ---
  const handleApproveHomebrew = (id: string) => {
    setHomebrewItems(prev => prev.map(item => {
      if (item.id === id) {
        addSystemLog('Aprovação Homebrew', `Aprovou item "${item.name}" oficialmente para o Códice`, 'success');
        return { ...item, approved: true };
      }
      return item;
    }));
  };

  const handleRejectHomebrew = (id: string) => {
    const found = homebrewItems.find(i => i.id === id);
    if (found) {
      setHomebrewItems(prev => prev.filter(item => item.id !== id));
      addSystemLog('Rejeição Homebrew', `Recusou/Arquivou sugestão "${found.name}"`, 'warning');
    }
  };

  const handleAddOfficialItem = (item: AcervoItem) => {
    // Treat official newly added items as an addition to homebrewItems that are automatically marked "approved"
    setHomebrewItems(prev => [...prev, item]);
    addSystemLog('Adição de Escriba', `Novo item oficial sintonizado: "${item.name}"`, 'success');
  };

  // --- Admin handlers ---
  const handleChangeUserRole = (email: string, newRole: UserRole) => {
    // Direct simulated role change
    if (email === currentUser?.email) {
      setCurrentUser(prev => prev ? { ...prev, role: newRole } : null);
    }
    addSystemLog('Alteração de Cargo', `Modificou papel de ${email} para ${newRole}`, 'warning');
  };

  const handleResetSystem = () => {
    if (confirm('Deseja restaurar as configurações originais de fábrica de Arton? Fichas e campanhas de teste serão limpas.')) {
      setFichas(INITIAL_FICHAS);
      setCampanhas(INITIAL_CAMPANHAS);
      setHomebrewItems([]);
      setLogs(INITIAL_LOGS);
      setFavoriteIds([]);
      addSystemLog('Reset do Sistema', 'Banco de dados restaurado ao estado inicial', 'warning');
    }
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  // --- Favorites handler ---
  const handleToggleFavorite = (id: string) => {
    setFavoriteIds(prev => {
      const isFav = prev.includes(id);
      if (isFav) {
        addSystemLog('Remover Favorito', `Item removido da biblioteca particular`, 'info');
        return prev.filter(fId => fId !== id);
      } else {
        addSystemLog('Adicionar Favorito', `Sintonizou item aos favoritos`, 'success');
        return [...prev, id];
      }
    });
  };

  // Filter sheets depending on logged-in user (Visitante sees nothing/test; Players see their own sheets)
  const userFichas = currentUser 
    ? fichas.filter(f => f.userId === currentUser.email)
    : [];

  // Filter campaigns depending on logged-in user
  const userCampanhas = currentUser?.role === 'admin'
    ? campanhas // Admin sees everything
    : campanhas.filter(c => c.mestreId === currentUser?.email);

  const favoriteItemsList = [...ACERVO_OFICIAL, ...homebrewItems].filter(item => favoriteIds.includes(item.id));

  // Access constraints helpers
  const canAccessCampanhas = currentUser?.role === 'mestre' || currentUser?.role === 'admin';
  const canAccessCurator = currentUser?.role === 'curador' || currentUser?.role === 'admin';
  const canAccessAdmin = currentUser?.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0E0E12] via-[#0E0E12] to-[#16161D] text-[#F5F3EE] flex flex-col font-sans selection:bg-[#C0392B]/50 selection:text-white" id="app-root">
      
      {/* Global Header / Top bar */}
      <header className="sticky top-0 z-30 bg-[#0E0E12]/80 backdrop-blur-md border-b border-white/5 py-4 px-6" id="app-header">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          
          {/* Logo brand left */}
          <button 
            onClick={() => {
              setActiveView('landing');
              setActiveFichaForEditing(null);
            }}
            className="flex items-center gap-2 text-left group"
          >
            <div className="p-2 bg-[#C0392B]/10 border border-[#C0392B]/30 rounded-xl text-[#D32F2F] group-hover:bg-[#C0392B]/20 transition-all">
              <Swords className="w-5 h-5 text-amber-500 animate-pulse" />
            </div>
            <div>
              <span className="font-serif text-lg font-bold tracking-tight text-[#F5F3EE] group-hover:text-[#C8A04A] transition-colors block">
                Códice de Arton
              </span>
              <span className="text-[10px] text-[#8A8FA3] font-mono tracking-widest uppercase block">
                Tormenta20
              </span>
            </div>
          </button>

          {/* Navigation Links (Middle area for desktop/tablet) */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => {
                setActiveView('acervo');
                setActiveFichaForEditing(null);
              }}
              className={`px-4 py-2 text-xs font-serif uppercase tracking-wider font-semibold rounded-lg transition-all ${
                activeView === 'acervo' ? 'bg-[#C0392B]/15 text-[#F5F3EE] border border-[#C0392B]/30' : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
              }`}
            >
              Acervo
            </button>

            {/* Fichas View available for all (Visitante can check too) */}
            <button
              onClick={() => {
                setActiveView('fichas');
                setActiveFichaForEditing(null);
              }}
              className={`px-4 py-2 text-xs font-serif uppercase tracking-wider font-semibold rounded-lg transition-all ${
                activeView === 'fichas' ? 'bg-[#C0392B]/15 text-[#F5F3EE] border border-[#C0392B]/30' : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
              }`}
            >
              Fichas
            </button>

            {/* Campaign view restricted to Mestre and Admin */}
            {canAccessCampanhas && (
              <button
                onClick={() => {
                  setActiveView('campanhas');
                  setActiveFichaForEditing(null);
                }}
                className={`px-4 py-2 text-xs font-serif uppercase tracking-wider font-semibold rounded-lg transition-all ${
                  activeView === 'campanhas' ? 'bg-[#C0392B]/15 text-[#F5F3EE] border border-[#C0392B]/30' : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
                }`}
              >
                Campanhas
              </button>
            )}

            {/* Curator view restricted to Curador and Admin */}
            {canAccessCurator && (
              <button
                onClick={() => {
                  setActiveView('curator');
                  setActiveFichaForEditing(null);
                }}
                className={`px-4 py-2 text-xs font-serif uppercase tracking-wider font-semibold rounded-lg transition-all ${
                  activeView === 'curator' ? 'bg-[#C0392B]/15 text-[#F5F3EE] border border-[#C0392B]/30' : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
                }`}
              >
                Curadoria
              </button>
            )}
          </nav>

          {/* Authentication & admin right controls */}
          <div className="flex items-center gap-3">
            
            {/* Command-K search button indicator */}
            <button
              onClick={() => setIsCmdPaletteOpen(true)}
              className="p-2 border border-white/5 hover:border-[#C8A04A]/30 bg-[#16161D]/60 rounded-xl text-[#8A8FA3] hover:text-[#F5F3EE] transition-all flex items-center gap-2 text-xs font-mono select-none"
              title="Paleta de comandos rápida"
            >
              <Search className="w-4 h-4 text-[#C8A04A]" />
              <span className="hidden lg:inline bg-white/5 px-1.5 py-0.5 rounded text-[10px]">Ctrl + Espaço</span>
            </button>

            {!currentUser ? (
              <button
                onClick={() => setIsLoginOpen(true)}
                className="px-4 py-2 bg-[#C0392B] hover:bg-[#D32F2F] text-white rounded-xl text-xs font-semibold font-sans transition-all shadow-md shadow-red-950/20"
                id="header-login-btn"
              >
                Entrar no Portal
              </button>
            ) : (
              <div className="flex items-center gap-2">
                
                {/* Admin button if admin role */}
                {canAccessAdmin && (
                  <button
                    onClick={() => {
                      setActiveView('admin');
                      setActiveFichaForEditing(null);
                    }}
                    className={`p-2 bg-gradient-to-r from-amber-500/10 to-[#16161D] border border-[#C8A04A]/40 rounded-xl text-xs font-serif text-[#C8A04A] font-semibold flex items-center gap-1.5 transition-all ${
                      activeView === 'admin' ? 'border-[#C8A04A] bg-[#C8A04A]/20' : 'hover:bg-white/5'
                    }`}
                    id="admin-portal-btn"
                    title="Acessar o Painel Administrativo"
                  >
                    <Sliders className="w-3.5 h-3.5 text-amber-500" /> Painel Admin
                  </button>
                )}

                {/* User details capsule */}
                <div className="flex items-center gap-2 bg-white/5 border border-white/5 px-3 py-1.5 rounded-xl text-xs">
                  <div className="w-2 h-2 rounded-full bg-[#3FB068] animate-pulse" />
                  <span className="font-medium text-[#F5F3EE] truncate max-w-[100px]">{currentUser.name}</span>
                  <span className="text-[10px] text-[#C8A04A] bg-[#C8A04A]/10 border border-[#C8A04A]/20 px-1.5 py-0.5 rounded font-bold capitalize">
                    {currentUser.role}
                  </span>
                </div>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="p-2 border border-white/5 hover:border-rose-500/30 rounded-xl text-[#8A8FA3] hover:text-[#D32F2F] transition-all"
                  title="Sair do portal"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace (Displays active component dynamically) */}
      <main className="flex-1 w-full animate-fade-in relative">
        
        {/* VIEW 1: Landing Page */}
        {activeView === 'landing' && (
          <LandingPage
            onStartCreating={() => {
              setActiveFichaForEditing(null);
              setActiveView('ficha-editor');
            }}
            onGoToAcervo={() => setActiveView('acervo')}
            onOpenLogin={() => setIsLoginOpen(true)}
            isAuthenticated={!!currentUser}
            currentUser={currentUser}
          />
        )}

        {/* VIEW 2: AcervoBrowser */}
        {activeView === 'acervo' && (
          <AcervoBrowser
            currentUser={currentUser}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            homebrewItems={homebrewItems}
            onSelectDetailItem={(item) => setGlobalDetailItem(item)}
          />
        )}

        {/* VIEW 3: Fichas List */}
        {activeView === 'fichas' && (
          <FichasList
            currentUser={currentUser}
            fichas={currentUser ? userFichas : []} // guest sees empty list initially
            favoriteItems={favoriteItemsList}
            onSelectFicha={(ficha) => {
              setActiveFichaForEditing(ficha);
              setActiveView('ficha-editor');
            }}
            onDuplicateFicha={handleDuplicateFicha}
            onDeleteFicha={handleDeleteFicha}
            onNewFicha={() => {
              setActiveFichaForEditing(null);
              setActiveView('ficha-editor');
            }}
            onRemoveFavorite={handleToggleFavorite}
            onViewFavoriteDetail={(item) => setGlobalDetailItem(item)}
          />
        )}

        {/* VIEW 4: Campaigns View (Restricted) */}
        {activeView === 'campanhas' && canAccessCampanhas && currentUser && (
          <CampaignsView
            currentUser={currentUser}
            campanhas={userCampanhas}
            allFichas={fichas}
            onCreateCampanha={handleCreateCampaign}
            onAddCampanhaNote={handleAddCampaignNote}
            onCreateHomebrew={handleCreateHomebrew}
            onViewFicha={(ficha) => {
              setGlobalDetailItem({
                id: ficha.id,
                name: `Ficha de ${ficha.name}`,
                category: 'lore',
                subcategory: `Guerreiro Nível ${ficha.level}`,
                rarity: 'raro',
                description: `Raça: ${ficha.raceId}. Atributos: FOR ${ficha.atributos.forca}, DES ${ficha.atributos.destreza}, CON ${ficha.atributos.constituicao}, INT ${ficha.atributos.inteligencia}, SAB ${ficha.atributos.sabedoria}, CAR ${ficha.atributos.carisma}.`,
                effects: [
                  `Perícias Treinadas: ${ficha.periciasTreinadas.join(', ')}`,
                  `Poderes Escolhidos: ${ficha.poderesEscolhidos.join(', ') || 'Nenhum'}`,
                  `Magias Escolhidas: ${ficha.magiasEscolhidas?.join(', ') || 'Nenhuma'}`,
                  `Equipamentos: ${ficha.equipamentoIds?.join(', ') || 'Nenhum'}`
                ],
                source: 'Inspecionador de Fichas'
              });
            }}
          />
        )}

        {/* VIEW 5: Curator View (Restricted) */}
        {activeView === 'curator' && canAccessCurator && currentUser && (
          <CuratorView
            currentUser={currentUser}
            homebrewItems={homebrewItems}
            onApproveHomebrew={handleApproveHomebrew}
            onRejectHomebrew={handleRejectHomebrew}
            onAddOfficialItem={handleAddOfficialItem}
          />
        )}

        {/* VIEW 6: Admin Panel (Restricted) */}
        {activeView === 'admin' && canAccessAdmin && currentUser && (
          <AdminPanel
            currentUser={currentUser}
            logs={logs}
            userList={[
              currentUser,
              ...TEST_USERS.filter(u => u.email !== currentUser.email)
            ]}
            onChangeUserRole={handleChangeUserRole}
            onClearLogs={handleClearLogs}
            onResetSystem={handleResetSystem}
          />
        )}

        {/* VIEW 7: Sheet Creator (Full Character Editor) */}
        {activeView === 'ficha-editor' && (
          <SheetCreator
            currentUser={currentUser}
            onSaveFicha={handleSaveFicha}
            activeFicha={activeFichaForEditing}
            onClose={() => {
              setActiveView(currentUser ? 'fichas' : 'landing');
              setActiveFichaForEditing(null);
            }}
            allFichas={fichas}
          />
        )}
      </main>

      {/* Global Footer */}
      <footer className="py-8 text-center text-xs text-[#8A8FA3] border-t border-white/5 space-y-1 bg-[#0E0E12]/40 select-none">
        <p className="font-serif tracking-wider">Códice de Arton — Versão Jogo do Ano 2.0</p>
        <p className="font-sans">Este sistema segue as diretrizes do livro de Tormenta20 da Jambô Editora.</p>
        <div className="pt-2 flex justify-center gap-4 text-[10px] font-mono text-[#C8A04A]/60">
          <span>Ctrl + Espaço (Busca)</span>
          <span>•</span>
          <span>Fichas com Autovaliação</span>
        </div>
      </footer>

      {/* Global LoginForm Modal Overlay */}
      {isLoginOpen && (
        <LoginForm
          onLoginSuccess={handleLoginSuccess}
          onCancel={() => setIsLoginOpen(false)}
        />
      )}

      {/* Global Command Palette Overlay */}
      <CommandPalette
        isOpen={isCmdPaletteOpen}
        onClose={() => setIsCmdPaletteOpen(false)}
        acervo={[...ACERVO_OFICIAL, ...homebrewItems]}
        onSelectItem={(item) => setGlobalDetailItem(item)}
      />

      {/* Global details modal overlay (Triggered from Command Palette or Fichas Favorites) */}
      {globalDetailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" id="global-detail-modal">
          <div 
            className="absolute inset-0 bg-[#0E0E12]/85 backdrop-blur-md cursor-pointer" 
            onClick={() => setGlobalDetailItem(null)}
          />

          {/* Glass detail card container */}
          <div className="w-full max-w-xl bg-gradient-to-b from-[#16161D]/90 to-[#0E0E12]/95 border-2 border-[#C8A04A]/40 rounded-2xl shadow-2xl shadow-red-950/40 p-6 relative z-10 max-h-[85vh] overflow-y-auto backdrop-blur-xl custom-scrollbar space-y-6">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b border-white/5 pb-4">
              <div>
                <span className="text-[#C8A04A] font-serif text-xs uppercase tracking-widest block font-bold">
                  {globalDetailItem.category.toUpperCase()} • {globalDetailItem.subcategory || 'OFICIAL'}
                </span>
                <h2 className="text-2xl font-serif text-[#F5F3EE] font-bold mt-1">{globalDetailItem.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                {/* Rarity tag */}
                {globalDetailItem.rarity === 'lendario' ? (
                  <span className="text-[10px] bg-amber-500/15 text-[#C8A04A] border border-[#C8A04A]/40 px-2 py-0.5 rounded font-mono font-bold uppercase">Lendário</span>
                ) : globalDetailItem.rarity === 'raro' ? (
                  <span className="text-[10px] bg-purple-500/15 text-purple-400 border border-purple-500/40 px-2 py-0.5 rounded font-bold uppercase">Raro</span>
                ) : (
                  <span className="text-[10px] bg-gray-500/15 text-gray-400 border border-gray-600/40 px-2 py-0.5 rounded uppercase">Comum</span>
                )}
                
                {/* Star bookmark */}
                {currentUser && currentUser.role !== 'visitante' && (
                  <button
                    onClick={() => handleToggleFavorite(globalDetailItem.id)}
                    className="p-2 rounded bg-white/5 border border-white/5 text-[#8A8FA3] hover:text-[#C8A04A] transition-all"
                  >
                    <Star className={`w-4 h-4 ${favoriteIds.includes(globalDetailItem.id) ? 'fill-[#C8A04A] text-[#C8A04A]' : ''}`} />
                  </button>
                )}
              </div>
            </div>

            {/* Prerequisites */}
            {globalDetailItem.prerequisites && globalDetailItem.prerequisites.length > 0 && (
              <div className="p-3 bg-[#E0A030]/10 border border-[#E0A030]/30 rounded-xl">
                <span className="text-[10px] text-[#E0A030] uppercase tracking-wider block font-bold font-mono">Pré-requisitos:</span>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {globalDetailItem.prerequisites.map((req, idx) => (
                    <span key={idx} className="bg-[#E0A030]/20 text-[#E0A030] px-2.5 py-0.5 rounded text-xs font-sans font-medium">{req}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Description & effects */}
            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-bold font-mono font-sans">Descrição / Atributos:</span>
                <p className="text-[#8A8FA3] leading-relaxed italic">"{globalDetailItem.description}"</p>
              </div>

              {globalDetailItem.effects && globalDetailItem.effects.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <span className="text-[10px] text-[#C8A04A] uppercase tracking-wider block font-bold font-mono">Efeitos Ativos:</span>
                  <div className="space-y-2">
                    {globalDetailItem.effects.map((eff, idx) => (
                      <div key={idx} className="flex gap-2 items-start text-[#F5F3EE]">
                        <span className="text-[#C8A04A] font-bold font-mono">•</span>
                        <p className="leading-relaxed">{eff}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center pt-4 border-t border-white/5 text-xs text-[#8A8FA3]">
              <span className="font-mono italic">Fonte: {globalDetailItem.source || 'Grimório de Arton'}</span>
              <button
                onClick={() => setGlobalDetailItem(null)}
                className="px-5 py-2 bg-[#C0392B] hover:bg-[#D32F2F] text-white rounded-lg transition-all font-sans font-semibold shadow-md shadow-red-950/20"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
