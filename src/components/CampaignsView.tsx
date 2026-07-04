/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Campanha, FichaPersonagem, AcervoItem, User as UserType 
} from '../types';
import { 
  Compass, Plus, Sparkles, BookOpen, User, Copy, Trash2, 
  PlusCircle, Check, HelpCircle, ShieldAlert, FileText, Gift 
} from 'lucide-react';

interface CampaignsViewProps {
  currentUser: UserType;
  campanhas: Campanha[];
  allFichas: FichaPersonagem[];
  onCreateCampanha: (campanha: Campanha) => void;
  onAddCampanhaNote: (campId: string, note: string) => void;
  onCreateHomebrew: (item: AcervoItem) => void;
  onViewFicha: (ficha: FichaPersonagem) => void;
}

export default function CampaignsView({
  currentUser, campanhas, allFichas, onCreateCampanha, onAddCampanhaNote, onCreateHomebrew, onViewFicha
}: CampaignsViewProps) {
  
  // --- New campaign states ---
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState('');
  const [newCampaignDesc, setNewCampaignDesc] = useState('');

  // --- Campaign Note states ---
  const [newNoteText, setNewNoteText] = useState('');

  // --- Homebrew States ---
  const [showHomebrewModal, setShowHomebrewModal] = useState(false);
  const [hbName, setHbName] = useState('');
  const [hbCategory, setHbCategory] = useState<'poderes' | 'itens' | 'magias'>('poderes');
  const [hbSubcategory, setHbSubcategory] = useState('');
  const [hbRarity, setHbRarity] = useState<'comum' | 'incomum' | 'raro' | 'lendario'>('comum');
  const [hbDesc, setHbDesc] = useState('');
  const [hbPrereq, setHbPrereq] = useState('');
  const [hbEffect, setHbEffect] = useState('');

  // Selected active campaign
  const [activeCampId, setActiveCampId] = useState<string>(campanhas[0]?.id || '');
  const activeCampaign = campanhas.find(c => c.id === activeCampId);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampaignName.trim()) return;

    const newCamp: Campanha = {
      id: 'camp_' + Date.now(),
      name: newCampaignName,
      mestreId: currentUser.email,
      description: newCampaignDesc,
      code: 'T20-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
      jogadores: [],
      notes: ['Campanha iniciada por ' + currentUser.name]
    };

    onCreateCampanha(newCamp);
    setActiveCampId(newCamp.id);
    setNewCampaignName('');
    setNewCampaignDesc('');
    setShowCreateModal(false);
  };

  const handleAddNote = () => {
    if (!newNoteText.trim() || !activeCampaign) return;
    onAddCampanhaNote(activeCampaign.id, newNoteText.trim());
    setNewNoteText('');
  };

  const handleCreateHb = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hbName.trim() || !hbDesc.trim() || !activeCampaign) return;

    const newItem: AcervoItem = {
      id: 'hb_' + Date.now(),
      name: hbName,
      category: hbCategory,
      subcategory: hbSubcategory || (hbCategory === 'poderes' ? 'Geral' : hbCategory === 'itens' ? 'Acessório' : 'Universal'),
      rarity: hbRarity,
      description: hbDesc,
      prerequisites: hbPrereq ? [hbPrereq] : [],
      effects: hbEffect ? [hbEffect] : [],
      source: `Homebrew (Mesa: ${activeCampaign.name})`,
      isHomebrew: true,
      campaignId: activeCampaign.id,
      approved: false // awaits curator approval for public global databases, but active instantly at DM's table
    };

    onCreateHomebrew(newItem);
    
    // reset
    setHbName('');
    setHbDesc('');
    setHbPrereq('');
    setHbEffect('');
    setHbSubcategory('');
    setShowHomebrewModal(false);
  };

  // Find characters linked to active campaign players
  const getCampFichas = () => {
    if (!activeCampaign) return [];
    return allFichas.filter(f => activeCampaign.jogadores.some(j => j.fichaId === f.id));
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-8" id="campaigns-view">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
        <div>
          <span className="text-[#C8A04A] font-serif text-sm uppercase tracking-widest block font-bold">Painel do Mestre</span>
          <h1 className="text-3xl font-serif text-[#F5F3EE] mt-0.5">Mesa e Campanhas de RPG</h1>
          <p className="text-xs text-[#8A8FA3]">Gerencie histórias, aventureiros e regras caseiras para seus jogadores</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-[#C0392B] hover:bg-[#D32F2F] text-white px-5 py-2.5 rounded-xl text-xs font-semibold font-sans transition-all shadow-md shadow-red-950/20"
          id="create-campaign-btn"
        >
          <Plus className="w-4 h-4" /> Nova Campanha
        </button>
      </div>

      {campanhas.length === 0 ? (
        <div className="py-20 text-center bg-[#16161D]/20 border border-white/5 rounded-2xl flex flex-col items-center gap-4">
          <BookOpen className="w-12 h-12 text-[#C8A04A]/60" />
          <h2 className="font-serif text-xl text-[#F5F3EE]">Nenhuma crônica ativa</h2>
          <p className="text-xs text-[#8A8FA3] max-w-sm">
            Inicie sua primeira campanha em Arton, convide seus aventureiros usando o código de convite e lidere a mesa!
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-2 px-5 py-2.5 bg-[#C0392B] text-white text-xs font-semibold rounded-lg hover:bg-[#D32F2F] transition-all"
          >
            Começar Campanha
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Campaigns List selection (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-bold">Suas Crônicas Ativas:</span>
            <div className="space-y-2">
              {campanhas.map((camp) => (
                <button
                  key={camp.id}
                  onClick={() => setActiveCampId(camp.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    activeCampId === camp.id 
                      ? 'bg-gradient-to-r from-[#D32F2F]/20 to-[#C8A04A]/10 border-[#C8A04A]/40 text-[#F5F3EE]' 
                      : 'bg-[#16161D]/40 border-white/5 text-[#8A8FA3] hover:border-white/10 hover:text-[#F5F3EE]'
                  }`}
                >
                  <span className="font-serif block font-bold text-sm">{camp.name}</span>
                  <span className="text-[10px] block text-[#8A8FA3]/80 mt-1 truncate">
                    Código: {camp.code}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Active Campaign Details Workspace (9 cols) */}
          {activeCampaign ? (
            <div className="lg:col-span-9 space-y-6">
              
              {/* Campaign main glass info board */}
              <div className="bg-[#16161D]/40 border border-[#C8A04A]/20 rounded-2xl p-6 backdrop-blur-md space-y-4">
                <div className="flex justify-between items-start gap-4 flex-wrap">
                  <div>
                    <h2 className="text-2xl font-serif text-[#F5F3EE] font-bold">{activeCampaign.name}</h2>
                    <p className="text-xs text-[#8A8FA3] mt-1 leading-relaxed max-w-xl">{activeCampaign.description}</p>
                  </div>
                  {/* Invite Code Badge */}
                  <div className="bg-gradient-to-r from-amber-500/10 to-[#16161D] border border-[#C8A04A]/30 p-3 rounded-xl text-center min-w-[140px]">
                    <span className="block text-[9px] text-[#C8A04A] uppercase tracking-widest font-mono font-bold">Convite da Mesa</span>
                    <strong className="block text-base text-[#F5F3EE] font-mono tracking-wider mt-1">{activeCampaign.code}</strong>
                  </div>
                </div>
              </div>

              {/* Grid: Players on the table & campaign notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Panel: Jogadores Joined */}
                <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md space-y-4">
                  <span className="text-xs text-[#C8A04A] font-serif uppercase tracking-widest block font-bold border-b border-white/5 pb-2">
                    Aventureiros na Mesa
                  </span>

                  {getCampFichas().length === 0 ? (
                    <div className="py-12 text-center text-[#8A8FA3] space-y-1">
                      <User className="w-8 h-8 text-gray-600 mx-auto" />
                      <p className="font-serif text-sm">Nenhum guerreiro adentrou a taverna</p>
                      <span className="text-[10px] block text-[#8A8FA3]/60">Dê o código {activeCampaign.code} aos jogadores para ingressarem</span>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                      {getCampFichas().map((ficha) => (
                        <div 
                          key={ficha.id}
                          className="p-3 bg-[#0E0E12]/60 border border-white/5 rounded-xl flex items-center justify-between"
                        >
                          <div>
                            <span className="font-serif font-bold text-[#F5F3EE] text-sm block">{ficha.name}</span>
                            <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block">
                              Classe: {ficha.classId} • Nível {ficha.level}
                            </span>
                          </div>
                          
                          <button
                            onClick={() => onViewFicha(ficha)}
                            className="text-xs bg-white/5 border border-white/5 hover:border-[#C8A04A] px-2.5 py-1.5 rounded-lg text-[#C8A04A] hover:text-[#F5F3EE] transition-all font-sans"
                          >
                            Inspecionar Ficha
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Panel: Campaign Logs and notes */}
                <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <span className="text-xs text-[#C8A04A] font-serif uppercase tracking-widest block font-bold border-b border-white/5 pb-2">
                      Crônicas & Diário de Sessão
                    </span>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {activeCampaign.notes.map((note, idx) => (
                        <div key={idx} className="p-2.5 bg-[#0E0E12]/40 border border-white/5 rounded-lg text-xs text-[#8A8FA3] leading-relaxed">
                          • {note}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Add note tool */}
                  <div className="flex gap-2 border-t border-white/5 pt-3">
                    <input
                      type="text"
                      className="flex-1 bg-[#0E0E12] border border-white/5 focus:border-[#C8A04A] rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                      placeholder="Registrar acontecimento da sessão..."
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                    />
                    <button
                      onClick={handleAddNote}
                      className="px-3.5 bg-[#C8A04A] text-black text-xs font-bold rounded-lg hover:bg-amber-400 transition-all flex items-center justify-center"
                    >
                      Gravar
                    </button>
                  </div>
                </div>
              </div>

              {/* Panel: Rules Caseiras (Homebrew Control) */}
              <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md space-y-4">
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <div>
                    <span className="text-xs text-[#C8A04A] font-serif uppercase tracking-widest block font-bold">
                      Arsenal Customizado (Homebrew)
                    </span>
                    <p className="text-[10px] text-[#8A8FA3] mt-0.5">Poderes, poções ou armas customizadas que criam a assinatura da sua mesa.</p>
                  </div>

                  <button
                    onClick={() => setShowHomebrewModal(true)}
                    className="flex items-center gap-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 px-3 py-1.5 rounded-lg text-[11px] font-sans transition-all"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Forjar Customizado
                  </button>
                </div>

                <div className="text-center py-6 text-xs text-[#8A8FA3]">
                  <span>Os Homebrews forjados ficam disponíveis instantaneamente para a busca dos seus jogadores!</span>
                </div>
              </div>

            </div>
          ) : null}
        </div>
      )}

      {/* MODAL 1: Create Campaign modal overlay */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setShowCreateModal(false)} />
          <form 
            onSubmit={handleCreateCampaign} 
            className="w-full max-w-md bg-[#16161D] border border-[#C8A04A]/40 rounded-2xl p-6 relative z-10 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-serif text-[#C8A04A] border-b border-[#C8A04A]/20 pb-2">Iniciar Nova Saga</h3>
            
            <div className="space-y-1">
              <label className="text-xs text-[#8A8FA3]">Nome da Campanha</label>
              <input
                type="text"
                required
                className="w-full bg-[#0E0E12] border border-white/5 focus:border-[#C8A04A] rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                placeholder="Ex: O Fim da Tormenta"
                value={newCampaignName}
                onChange={(e) => setNewCampaignName(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#8A8FA3]">Breve Sinopse da Trama</label>
              <textarea
                className="w-full h-24 bg-[#0E0E12] border border-white/5 focus:border-[#C8A04A] rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none resize-none"
                placeholder="Uma tempestade aberrante ameaça arruinar..."
                value={newCampaignDesc}
                onChange={(e) => setNewCampaignDesc(e.target.value)}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex-1 py-2 border border-white/5 rounded-lg text-xs text-[#8A8FA3]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-[#C0392B] text-white rounded-lg text-xs font-semibold"
              >
                Efetuar Abertura
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: Create Homebrew Modal Overlay */}
      {showHomebrewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setShowHomebrewModal(false)} />
          <form 
            onSubmit={handleCreateHb} 
            className="w-full max-w-lg bg-[#16161D] border border-purple-500/30 rounded-2xl p-6 relative z-10 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <h3 className="text-lg font-serif text-[#C8A04A] border-b border-white/5 pb-2">Forjar Conhecimento Customizado (Homebrew)</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[#8A8FA3]">Nome do Item / Poder</label>
                <input
                  type="text"
                  required
                  className="w-full bg-[#0E0E12] border border-white/5 focus:border-purple-400 rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                  placeholder="Ex: Machado de Matéria Vermelha"
                  value={hbName}
                  onChange={(e) => setHbName(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#8A8FA3]">Categoria</label>
                <select
                  value={hbCategory}
                  onChange={(e) => setHbCategory(e.target.value as any)}
                  className="w-full bg-[#0E0E12] border border-white/5 rounded-lg p-2 text-xs text-[#F5F3EE] outline-none"
                >
                  <option value="poderes">Poder Geral / Combate</option>
                  <option value="itens">Equipamento / Artefato</option>
                  <option value="magias">Magia Secreta</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[#8A8FA3]">Subcategoria / Tipo</label>
                <input
                  type="text"
                  className="w-full bg-[#0E0E12] border border-white/5 focus:border-purple-400 rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                  placeholder="Ex: Arma de Duas Mãos / Alquimia"
                  value={hbSubcategory}
                  onChange={(e) => setHbSubcategory(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#8A8FA3]">Raridade</label>
                <select
                  value={hbRarity}
                  onChange={(e) => setHbRarity(e.target.value as any)}
                  className="w-full bg-[#0E0E12] border border-white/5 rounded-lg p-2 text-xs text-[#F5F3EE] outline-none"
                >
                  <option value="comum">Comum</option>
                  <option value="incomum">Incomum</option>
                  <option value="raro">Raro</option>
                  <option value="lendario">Lendário</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#8A8FA3]">Requisitos / Custo</label>
              <input
                type="text"
                className="w-full bg-[#0E0E12] border border-white/5 focus:border-purple-400 rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                placeholder="Ex: FOR 15, Nível 5 / Gasto: 2 PM"
                value={hbPrereq}
                onChange={(e) => setHbPrereq(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#8A8FA3]">Descrição Fantasia</label>
              <textarea
                required
                className="w-full h-16 bg-[#0E0E12] border border-white/5 focus:border-purple-400 rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none resize-none"
                placeholder="Como é a aparência desse item misterioso..."
                value={hbDesc}
                onChange={(e) => setHbDesc(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#8A8FA3]">Mecânicas e Efeitos de Combate</label>
              <input
                type="text"
                className="w-full bg-[#0E0E12] border border-white/5 focus:border-purple-400 rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                placeholder="Ex: Concede +2 no dano contra inimigos tocados pela Tormenta."
                value={hbEffect}
                onChange={(e) => setHbEffect(e.target.value)}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowHomebrewModal(false)}
                className="flex-1 py-2 border border-white/5 rounded-lg text-xs text-[#8A8FA3]"
              >
                Descartar
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-purple-600 text-white rounded-lg text-xs font-semibold hover:bg-purple-500 transition-all"
              >
                Canalizar na Mesa
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
