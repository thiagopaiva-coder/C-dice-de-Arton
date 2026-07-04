/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  AcervoItem, User as UserType 
} from '../types';
import { 
  Sparkles, Plus, Search, BookOpen, Star, Filter, 
  Trash2, ShieldCheck, CheckCircle2, AlertCircle 
} from 'lucide-react';
import { ACERVO_OFICIAL } from '../data/db';

interface CuratorViewProps {
  currentUser: UserType;
  homebrewItems: AcervoItem[];
  onApproveHomebrew: (id: string) => void;
  onRejectHomebrew: (id: string) => void;
  onAddOfficialItem: (item: AcervoItem) => void;
}

export default function CuratorView({
  currentUser, homebrewItems, onApproveHomebrew, onRejectHomebrew, onAddOfficialItem
}: CuratorViewProps) {
  
  const [showAddModal, setShowAddModal] = useState(false);

  // New official item form fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'poderes' | 'pericias' | 'magias' | 'itens' | 'lore'>('poderes');
  const [subcategory, setSubcategory] = useState('');
  const [rarity, setRarity] = useState<'comum' | 'incomum' | 'raro' | 'lendario'>('comum');
  const [description, setDescription] = useState('');
  const [prereq, setPrereq] = useState('');
  const [effect, setEffect] = useState('');

  // Search filter
  const [query, setQuery] = useState('');

  const handleAddOfficial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    const newItem: AcervoItem = {
      id: 'item_off_' + Date.now(),
      name,
      category,
      subcategory: subcategory || (category === 'poderes' ? 'Geral' : category === 'itens' ? 'Acessório' : 'Universal'),
      rarity,
      description,
      prerequisites: prereq ? [prereq] : [],
      effects: effect ? [effect] : [],
      source: 'Atualização de Escriba',
      approved: true
    };

    onAddOfficialItem(newItem);

    // reset
    setName('');
    setDescription('');
    setPrereq('');
    setEffect('');
    setSubcategory('');
    setShowAddModal(false);
  };

  // Filter queue of unapproved homebrews
  const pendingHb = homebrewItems.filter(hb => !hb.approved);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-8" id="curator-view">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
        <div>
          <span className="text-[#C8A04A] font-serif text-sm uppercase tracking-widest block font-bold">Conselho Editorial</span>
          <h1 className="text-3xl font-serif text-[#F5F3EE] mt-0.5">Gestão do Grimório de Arton</h1>
          <p className="text-xs text-[#8A8FA3]">Monitore e aprove as contribuições mecânicas da comunidade para o Códice</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-[#C0392B] hover:bg-[#D32F2F] text-white px-5 py-2.5 rounded-xl text-xs font-semibold font-sans transition-all shadow-md shadow-red-950/20"
        >
          <Plus className="w-4 h-4" /> Novo Item Oficial
        </button>
      </div>

      {/* Grid: Pending Review queue vs Official database */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: Fila de Aprovação (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#C8A04A] font-serif uppercase tracking-widest block font-bold">
              Homebrew em Fila de Revisão ({pendingHb.length})
            </span>
            <span className="text-[10px] text-purple-400 font-mono bg-purple-500/10 border border-purple-500/20 px-1.5 py-0.5 rounded font-bold">Futura Integração</span>
          </div>

          {pendingHb.length === 0 ? (
            <div className="p-8 text-center bg-[#16161D]/20 border border-white/5 rounded-2xl space-y-2 text-[#8A8FA3]">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto opacity-70" />
              <p className="font-serif text-sm text-[#F5F3EE]">Nenhuma sugestão pendente</p>
              <span className="text-[10px] block text-[#8A8FA3]/60">Todas as regras caseiras submetidas por mestres estão integradas ou arquivadas.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingHb.map((hb) => (
                <div 
                  key={hb.id}
                  className="p-5 bg-[#16161D]/50 border border-purple-500/20 rounded-2xl space-y-3 relative overflow-hidden"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="font-serif text-sm font-semibold text-[#F5F3EE]">{hb.name}</h4>
                      <span className="text-[9px] text-[#8A8FA3] uppercase tracking-wider block font-bold mt-0.5">
                        {hb.category} • {hb.subcategory}
                      </span>
                    </div>
                    <span className="text-[9px] bg-purple-500/15 text-purple-300 border border-purple-500/30 px-1.5 py-0.5 rounded-full uppercase font-bold">Homebrew</span>
                  </div>

                  <p className="text-xs text-[#8A8FA3] leading-relaxed line-clamp-2 italic">
                    "{hb.description}"
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px]">
                    <span className="text-[#8A8FA3]/60 truncate max-w-[50%]">Mesa: {hb.source}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onRejectHomebrew(hb.id)}
                        className="px-2.5 py-1.5 rounded bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-sans transition-all"
                      >
                        Recusar
                      </button>
                      <button
                        onClick={() => onApproveHomebrew(hb.id)}
                        className="px-2.5 py-1.5 rounded bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-sans font-medium transition-all"
                      >
                        Aprovar para o Códice
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Current Official entries search list (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#C8A04A] font-serif uppercase tracking-widest block font-bold">
              Base Oficial Consultável
            </span>
            <div className="relative w-48">
              <input
                type="text"
                placeholder="Filtro rápido..."
                className="w-full bg-[#0E0E12] border border-white/5 rounded-lg px-2.5 py-1 text-xs text-[#F5F3EE] outline-none placeholder:text-[#8A8FA3]/40"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md">
            <div className="max-h-[400px] overflow-y-auto divide-y divide-white/5 custom-scrollbar">
              {ACERVO_OFICIAL.filter(item => 
                item.name.toLowerCase().includes(query.toLowerCase()) || 
                item.category.toLowerCase().includes(query.toLowerCase())
              ).map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between text-xs hover:bg-white/5 transition-all">
                  <div className="max-w-[75%] space-y-0.5">
                    <span className="font-serif font-semibold text-[#F5F3EE]">{item.name}</span>
                    <p className="text-[10px] text-[#8A8FA3] lowercase capitalize italic">
                      ({item.subcategory || item.category})
                    </p>
                    <p className="text-xs text-[#8A8FA3]/70 line-clamp-1 italic">"{item.description}"</p>
                  </div>
                  
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono uppercase font-bold">
                    Verificado
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Add Official Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setShowAddModal(false)} />
          <form 
            onSubmit={handleAddOfficial} 
            className="w-full max-w-lg bg-[#16161D] border border-[#C8A04A]/40 rounded-2xl p-6 relative z-10 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <h3 className="text-lg font-serif text-[#C8A04A] border-b border-white/5 pb-2">Cadastrar Conhecimento Oficial</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[#8A8FA3]">Nome do Item / Poder / Magia</label>
                <input
                  type="text"
                  required
                  className="w-full bg-[#0E0E12] border border-white/5 focus:border-[#C8A04A] rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                  placeholder="Ex: Foco em Magia"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#8A8FA3]">Categoria do Grimório</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-[#0E0E12] border border-white/5 rounded-lg p-2 text-xs text-[#F5F3EE] outline-none"
                >
                  <option value="poderes">Poderes</option>
                  <option value="itens">Itens & Equipamentos</option>
                  <option value="magias">Magias</option>
                  <option value="lore">Lore & História</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[#8A8FA3]">Subcategoria</label>
                <input
                  type="text"
                  className="w-full bg-[#0E0E12] border border-white/5 focus:border-[#C8A04A] rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                  placeholder="Ex: Geral / Arma Leve / Arcana"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#8A8FA3]">Raridade</label>
                <select
                  value={rarity}
                  onChange={(e) => setRarity(e.target.value as any)}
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
              <label className="text-xs text-[#8A8FA3]">Pré-requisitos de Regra</label>
              <input
                type="text"
                className="w-full bg-[#0E0E12] border border-white/5 focus:border-[#C8A04A] rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                placeholder="Ex: INT 13, Conhecimento Mágico"
                value={prereq}
                onChange={(e) => setPrereq(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#8A8FA3]">Descrição de Regra ou Histórico</label>
              <textarea
                required
                className="w-full h-20 bg-[#0E0E12] border border-white/5 focus:border-[#C8A04A] rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none resize-none"
                placeholder="Insira as regras completas oficiais de Tormenta20..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#8A8FA3]">Efeitos Adicionais de Modificador (Opcional)</label>
              <input
                type="text"
                className="w-full bg-[#0E0E12] border border-white/5 focus:border-[#C8A04A] rounded-lg px-3 py-2 text-xs text-[#F5F3EE] outline-none"
                placeholder="Ex: Recebe +1 em testes de Misticismo"
                value={effect}
                onChange={(e) => setEffect(e.target.value)}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2 border border-white/5 rounded-lg text-xs text-[#8A8FA3]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-[#C0392B] text-white rounded-lg text-xs font-semibold hover:bg-[#D32F2F] transition-all"
              >
                Sintonizar no Códice
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
