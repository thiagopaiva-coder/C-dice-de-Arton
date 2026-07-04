/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  AcervoItem, User as UserType, Category 
} from '../types';
import { 
  LISTA_PERICIAS, ACERVO_OFICIAL, SkillDefinition 
} from '../data/db';
import { 
  Search, BookOpen, Star, Sparkles, Filter, Award, Zap, 
  Compass, Shield, AlertTriangle, Eye, Plus, ArrowLeft, Trash2
} from 'lucide-react';

interface AcervoBrowserProps {
  currentUser: UserType | null;
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  homebrewItems: AcervoItem[];
  onSelectDetailItem?: (item: AcervoItem) => void;
  initialCategory?: Category;
}

export default function AcervoBrowser({ 
  currentUser, favoriteIds, onToggleFavorite, homebrewItems, onSelectDetailItem, initialCategory = 'poderes'
}: AcervoBrowserProps) {
  const isGuest = !currentUser || currentUser.role === 'visitante';
  
  // Combine official items and campaigns' approved homebrew items
  const fullAcervo = [...ACERVO_OFICIAL, ...homebrewItems];

  const [activeCategory, setActiveCategory] = useState<Category>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRarity, setSelectedRarity] = useState<string>('todos');
  const [selectedSub, setSelectedSub] = useState<string>('todos');

  // Selected item for full detail overlay
  const [detailItem, setDetailItem] = useState<AcervoItem | null>(null);

  // Filter lists based on query & selected state
  const getSubcategories = () => {
    const subs = new Set<string>();
    fullAcervo.forEach(item => {
      if (item.category === activeCategory && item.subcategory) {
        subs.add(item.subcategory);
      }
    });
    return Array.from(subs);
  };

  const filteredItems = fullAcervo.filter(item => {
    if (item.category !== activeCategory) return false;
    
    // Search query
    const matchesSearch = searchQuery.trim() === '' || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.subcategory && item.subcategory.toLowerCase().includes(searchQuery.toLowerCase()));

    // Rarity
    const matchesRarity = selectedRarity === 'todos' || item.rarity === selectedRarity;

    // Subcategory
    const matchesSub = selectedSub === 'todos' || item.subcategory === selectedSub;

    return matchesSearch && matchesRarity && matchesSub;
  });

  const getRarityBadge = (rarity: string) => {
    switch (rarity) {
      case 'lendario': 
        return <span className="text-[10px] bg-amber-500/15 text-[#C8A04A] border border-[#C8A04A]/40 px-2 py-0.5 rounded font-mono font-bold tracking-wider">Lendário</span>;
      case 'raro': 
        return <span className="text-[10px] bg-purple-500/15 text-purple-400 border border-purple-500/40 px-2 py-0.5 rounded font-bold">Raro</span>;
      case 'incomum': 
        return <span className="text-[10px] bg-blue-500/15 text-blue-300 border border-blue-500/40 px-2 py-0.5 rounded font-medium">Incomum</span>;
      default: 
        return <span className="text-[10px] bg-gray-500/15 text-gray-400 border border-gray-600/40 px-2 py-0.5 rounded">Comum</span>;
    }
  };

  const getCategoryIcon = (category: Category) => {
    switch (category) {
      case 'poderes': return <Award className="w-5 h-5 text-amber-500" />;
      case 'pericias': return <Shield className="w-5 h-5 text-emerald-500" />;
      case 'magias': return <Zap className="w-5 h-5 text-[#C8A04A]" />;
      case 'itens': return <Compass className="w-5 h-5 text-cyan-500" />;
      case 'lore': return <BookOpen className="w-5 h-5 text-[#D32F2F]" />;
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-8" id="acervo-browser-view">
      
      {/* Search Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
        <div>
          <span className="text-[#C8A04A] font-serif text-sm uppercase tracking-widest block font-bold">Acervo de Arton</span>
          <h1 className="text-3xl font-serif text-[#F5F3EE] mt-0.5">Compêndio e Grimório Oficial</h1>
          <p className="text-xs text-[#8A8FA3]">Explore as leis físicas, divinas e heróicas de Tormenta20</p>
        </div>

        {/* Global Instant Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8FA3]" />
          <input
            type="text"
            className="w-full bg-[#16161D]/80 border border-white/5 focus:border-[#C8A04A] rounded-xl pl-9 pr-4 py-2.5 text-xs text-[#F5F3EE] outline-none transition-all placeholder:text-[#8A8FA3]/60"
            placeholder="Pesquisar neste tomo..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="acervo-search-input"
          />
        </div>
      </div>

      {/* Main categories selector */}
      <div className="flex overflow-x-auto gap-2 p-1.5 bg-[#16161D]/80 border border-white/5 rounded-2xl backdrop-blur-md">
        {(['poderes', 'pericias', 'magias', 'itens', 'lore'] as Category[]).map((cat) => {
          const isActive = activeCategory === cat;
          const displayName = {
            poderes: 'Poderes',
            pericias: 'Perícias',
            magias: 'Magias',
            itens: 'Itens & Equipamento',
            lore: 'Lore & História'
          }[cat];

          return (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setSelectedSub('todos');
                setSelectedRarity('todos');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-serif text-sm font-medium transition-all whitespace-nowrap ${
                isActive 
                  ? 'bg-gradient-to-r from-[#D32F2F]/20 to-[#C8A04A]/10 border border-[#D32F2F]/40 text-[#F5F3EE] shadow-lg shadow-red-950/20' 
                  : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
              }`}
              id={`category-btn-${cat}`}
            >
              {getCategoryIcon(cat)}
              {displayName}
            </button>
          );
        })}
      </div>

      {/* Two Column Workspace: Filters on Left (tablet/desktop) and Cards Grid on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Sidebar Filters */}
        <div className="space-y-6">
          <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-5">
            <h3 className="text-xs text-[#C8A04A] font-serif uppercase tracking-widest font-bold flex items-center gap-1.5 border-b border-white/5 pb-2">
              <Filter className="w-3.5 h-3.5 text-amber-500" /> Filtros Cósmicos
            </h3>

            {/* Subcategory dropdown (re-populated based on active category) */}
            {getSubcategories().length > 0 && (
              <div className="space-y-1.5">
                <label className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-semibold">Subcategoria</label>
                <select
                  value={selectedSub}
                  onChange={(e) => setSelectedSub(e.target.value)}
                  className="w-full bg-[#0E0E12] border border-white/5 rounded-lg p-2 text-xs text-[#F5F3EE] outline-none"
                >
                  <option value="todos">Todas as Subcategorias</option>
                  {getSubcategories().map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Rarity selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-semibold">Raridade</label>
              <div className="space-y-1">
                {['todos', 'comum', 'incomum', 'raro', 'lendario'].map(r => (
                  <button
                    key={r}
                    onClick={() => setSelectedRarity(r)}
                    className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs capitalize transition-all ${
                      selectedRarity === r 
                        ? 'bg-white/5 text-[#F5F3EE] font-semibold border-l-2 border-l-[#C8A04A]' 
                        : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
                    }`}
                  >
                    {r === 'todos' ? 'Todas as Raridades' : r}
                  </button>
                ))}
              </div>
            </div>

            {/* Reset buttons */}
            {(selectedRarity !== 'todos' || selectedSub !== 'todos' || searchQuery !== '') && (
              <button
                onClick={() => {
                  setSelectedRarity('todos');
                  setSelectedSub('todos');
                  setSearchQuery('');
                }}
                className="w-full py-2 border border-dashed border-[#D32F2F]/30 hover:border-[#D32F2F] rounded-lg text-xs text-[#D32F2F] hover:bg-[#D32F2F]/5 transition-all font-sans font-medium"
              >
                Limpar Todos os Filtros
              </button>
            )}
          </div>

          {/* Quick lore sidebar widget */}
          <div className="p-5 bg-gradient-to-b from-[#C8A04A]/5 to-[#16161D]/10 border border-[#C8A04A]/10 rounded-2xl text-xs space-y-2">
            <span className="text-[#C8A04A] font-serif font-bold block">Conselho do Escriba:</span>
            <p className="text-[#8A8FA3] leading-relaxed">
              "Todos os poderes gerais e de combate exibidos aqui seguem a versão Jogo do Ano de Tormenta20. Caso queira introduzir regras caseiras na sua mesa, fale com seu Mestre para cadastrar Homebrews."
            </p>
          </div>
        </div>

        {/* Right Side: Grid of Glass Cards */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Active stats */}
          <div className="flex justify-between items-center text-xs text-[#8A8FA3] px-1 font-mono">
            <span>Resultados encontrados: {filteredItems.length}</span>
            <span>Tomo Oficial de Arton</span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="py-20 text-center bg-[#16161D]/20 border border-white/5 rounded-2xl flex flex-col items-center gap-3">
              <AlertTriangle className="w-10 h-10 text-[#C8A04A]/60 animate-pulse" />
              <p className="font-serif text-lg text-[#F5F3EE]">Nenhuma runa antiga encontrada...</p>
              <span className="text-xs text-[#8A8FA3] max-w-sm leading-relaxed">
                Tente redefinir seus filtros de busca ou examine se digitou os termos corretamente.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => {
                const isFavorite = favoriteIds.includes(item.id);

                return (
                  <div
                    key={item.id}
                    className="bg-[#16161D]/40 border border-white/5 hover:border-[#C8A04A]/30 rounded-2xl p-5 backdrop-blur-md flex flex-col justify-between space-y-4 transition-all hover:-translate-y-0.5 shadow-md hover:shadow-red-950/5 relative group"
                    id={`acervo-card-${item.id}`}
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h3 className="font-serif text-base text-[#F5F3EE] font-semibold group-hover:text-[#C8A04A] transition-colors">{item.name}</h3>
                          {item.subcategory && (
                            <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-semibold">{item.subcategory}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {getRarityBadge(item.rarity)}
                          
                          {/* Favorite button if authenticated */}
                          {!isGuest && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleFavorite(item.id);
                              }}
                              className="p-1 rounded bg-white/5 border border-white/5 text-[#8A8FA3] hover:text-[#C8A04A] transition-all"
                              title="Favoritar item do acervo"
                            >
                              <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-[#C8A04A] text-[#C8A04A]' : ''}`} />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-[#8A8FA3] line-clamp-3 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/5 flex justify-between items-center text-[11px]">
                      <span className="text-[#8A8FA3]/70 font-mono italic">
                        Fonte: {item.source || 'Livro Base'}
                      </span>
                      
                      <button
                        onClick={() => setDetailItem(item)}
                        className="flex items-center gap-1 text-[#C8A04A] hover:text-amber-400 font-sans font-medium transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" /> Detalhes
                      </button>
                    </div>
                    
                    {/* Homebrew label if applicable */}
                    {item.isHomebrew && (
                      <span className="absolute top-0.5 right-1/2 translate-x-1/2 bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-full px-2 py-0.5 text-[9px] uppercase font-bold font-sans">
                        Mesa Homebrew
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Detail Overlay Panel / Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" id="acervo-detail-modal">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-[#0E0E12]/85 backdrop-blur-md cursor-pointer" 
            onClick={() => setDetailItem(null)}
          />

          {/* Glass detail card container */}
          <div className="w-full max-w-xl bg-gradient-to-b from-[#16161D]/90 to-[#0E0E12]/95 border-2 border-[#C8A04A]/40 rounded-2xl shadow-2xl shadow-red-950/40 p-6 relative z-10 max-h-[85vh] overflow-y-auto backdrop-blur-xl custom-scrollbar space-y-6">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b border-white/5 pb-4">
              <div>
                <span className="text-[#C8A04A] font-serif text-xs uppercase tracking-widest block font-bold">
                  {detailItem.category.toUpperCase()} • {detailItem.subcategory || 'OFICIAL'}
                </span>
                <h2 className="text-2xl font-serif text-[#F5F3EE] font-bold mt-1">{detailItem.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                {getRarityBadge(detailItem.rarity)}
                {!isGuest && (
                  <button
                    onClick={() => onToggleFavorite(detailItem.id)}
                    className="p-2 rounded bg-white/5 border border-white/5 text-[#8A8FA3] hover:text-[#C8A04A] transition-all"
                  >
                    <Star className={`w-4 h-4 ${favoriteIds.includes(detailItem.id) ? 'fill-[#C8A04A] text-[#C8A04A]' : ''}`} />
                  </button>
                )}
              </div>
            </div>

            {/* Prerequisites if any */}
            {detailItem.prerequisites && detailItem.prerequisites.length > 0 && (
              <div className="p-3 bg-[#E0A030]/10 border border-[#E0A030]/30 rounded-xl">
                <span className="text-[10px] text-[#E0A030] uppercase tracking-wider block font-bold font-mono">Pré-requisitos:</span>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {detailItem.prerequisites.map((req, idx) => (
                    <span key={idx} className="bg-[#E0A030]/20 text-[#E0A030] px-2.5 py-0.5 rounded text-xs font-sans font-medium">{req}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Description and effects */}
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-bold font-mono">Descrição do Tomo:</span>
                <p className="text-xs text-[#8A8FA3] leading-relaxed italic">"{detailItem.description}"</p>
              </div>

              {detailItem.effects && detailItem.effects.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <span className="text-[10px] text-[#C8A04A] uppercase tracking-wider block font-bold font-mono">Efeitos de Regras e Atributos:</span>
                  <div className="space-y-2">
                    {detailItem.effects.map((eff, idx) => (
                      <div key={idx} className="flex gap-2 items-start text-xs text-[#F5F3EE]">
                        <span className="text-[#C8A04A] font-bold font-mono">•</span>
                        <p className="leading-relaxed">{eff}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dynamic tabular list when it exists */}
            {detailItem.tableData && (
              <div className="overflow-x-auto border border-white/5 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-white/5 text-[#C8A04A] border-b border-white/10 font-sans uppercase text-[10px]">
                      {detailItem.tableData.headers.map((h, idx) => (
                        <th key={idx} className="p-2.5">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-[#8A8FA3]">
                    {detailItem.tableData.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-white/5">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="p-2.5">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer buttons */}
            <div className="flex justify-between items-center pt-4 border-t border-white/5 text-xs text-[#8A8FA3]">
              <span className="font-mono italic">Fonte de Informação: {detailItem.source || 'Livro do Ano'}</span>
              <button
                onClick={() => setDetailItem(null)}
                className="px-5 py-2 bg-[#C0392B] hover:bg-[#D32F2F] text-white rounded-lg transition-all font-sans font-semibold shadow-md shadow-red-950/20"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
