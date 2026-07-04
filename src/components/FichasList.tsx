/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  FichaPersonagem, AcervoItem, User as UserType 
} from '../types';
import { 
  Plus, Edit3, Copy, Trash2, Heart, Download, FileText, 
  UserCheck, Shield, Sparkles, BookOpen, Skull, Eye 
} from 'lucide-react';
import { LISTA_CLASSES, LISTA_RACAS, ACERVO_OFICIAL } from '../data/db';

interface FichasListProps {
  currentUser: UserType | null;
  fichas: FichaPersonagem[];
  favoriteItems: AcervoItem[];
  onSelectFicha: (ficha: FichaPersonagem) => void;
  onDuplicateFicha: (ficha: FichaPersonagem) => void;
  onDeleteFicha: (id: string) => void;
  onNewFicha: () => void;
  onRemoveFavorite: (id: string) => void;
  onViewFavoriteDetail: (item: AcervoItem) => void;
}

export default function FichasList({
  currentUser, fichas, favoriteItems, onSelectFicha, onDuplicateFicha, 
  onDeleteFicha, onNewFicha, onRemoveFavorite, onViewFavoriteDetail
}: FichasListProps) {
  
  const isGuest = !currentUser || currentUser.role === 'visitante';

  const getClassName = (id: string) => {
    return LISTA_CLASSES.find(c => c.id === id)?.name || id;
  };

  const getRaceName = (id: string) => {
    return LISTA_RACAS.find(r => r.id === id)?.name || id;
  };

  // Export JSON file
  const handleExportJSON = (ficha: FichaPersonagem) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(ficha, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${ficha.name}_T20_Ficha.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-10" id="fichas-list-view">
      
      {/* Grid structure: Left side is saved sheets, Right side is bookmarked rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Sheets List (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <div>
              <span className="text-xs text-[#C8A04A] font-serif uppercase tracking-widest block font-bold">Seu Clã Heroico</span>
              <h2 className="text-2xl font-serif text-[#F5F3EE]">Minhas Fichas de Personagem</h2>
            </div>

            <button
              onClick={onNewFicha}
              className="flex items-center gap-1.5 bg-[#C0392B] hover:bg-[#D32F2F] text-white px-4 py-2.5 rounded-xl text-xs font-sans font-semibold transition-all shadow-md shadow-red-950/20"
              id="new-ficha-btn"
            >
              <Plus className="w-4 h-4" /> Nova Ficha
            </button>
          </div>

          {fichas.length === 0 ? (
            <div className="py-20 text-center bg-[#16161D]/20 border border-white/5 rounded-2xl space-y-4 flex flex-col items-center">
              <Skull className="w-12 h-12 text-[#8A8FA3]/40" />
              <h3 className="font-serif text-lg text-[#F5F3EE]">Nenhuma alma forjada neste Códice</h3>
              <p className="text-xs text-[#8A8FA3] max-w-xs leading-relaxed">
                Comece a escolher suas origens, selecione suas perícias e trilhe o caminho do herói agora mesmo.
              </p>
              <button
                onClick={onNewFicha}
                className="mt-2 px-5 py-2.5 bg-[#C0392B] text-white text-xs font-semibold rounded-lg hover:bg-[#D32F2F] transition-all"
              >
                Forjar Primeiro Personagem
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fichas.map((ficha) => {
                // Calculate quick HP
                const hp = 20 + ficha.atributos.constituicao; // simple preview calculation

                return (
                  <div
                    key={ficha.id}
                    className="bg-[#16161D]/40 border border-white/5 hover:border-[#C8A04A]/30 rounded-2xl p-5 backdrop-blur-md flex flex-col justify-between space-y-4 transition-all hover:-translate-y-0.5 group"
                    id={`ficha-card-${ficha.id}`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-serif text-lg text-[#F5F3EE] font-bold group-hover:text-[#C8A04A] transition-all truncate max-w-[140px]">{ficha.name}</h4>
                          <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-bold">
                            {getRaceName(ficha.raceId)} • {getClassName(ficha.classId)}
                          </span>
                        </div>
                        <span className="bg-[#C8A04A]/10 text-[#C8A04A] border border-[#C8A04A]/25 px-2 py-0.5 rounded font-mono text-[11px] font-bold">
                          Nível {ficha.level}
                        </span>
                      </div>

                      {/* Brief statistics */}
                      <div className="grid grid-cols-3 gap-2 text-center text-[10px] bg-white/5 p-2 rounded-xl border border-white/5 font-mono">
                        <div>
                          <span className="block text-[#8A8FA3]/70 uppercase">FOR</span>
                          <span className="font-bold text-[#F5F3EE]">{ficha.atributos.forca}</span>
                        </div>
                        <div>
                          <span className="block text-[#8A8FA3]/70 uppercase">DES</span>
                          <span className="font-bold text-[#F5F3EE]">{ficha.atributos.destreza}</span>
                        </div>
                        <div>
                          <span className="block text-[#8A8FA3]/70 uppercase">CON</span>
                          <span className="font-bold text-[#F5F3EE]">{ficha.atributos.constituicao}</span>
                        </div>
                      </div>
                    </div>

                    {/* Controls row */}
                    <div className="pt-3 border-t border-white/5 flex justify-between items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onSelectFicha(ficha)}
                          className="p-2 rounded bg-white/5 hover:bg-[#C8A04A]/10 text-[#8A8FA3] hover:text-[#C8A04A] transition-all border border-transparent hover:border-[#C8A04A]/20"
                          title="Editar personagem"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDuplicateFicha(ficha)}
                          className="p-2 rounded bg-white/5 hover:bg-[#C8A04A]/10 text-[#8A8FA3] hover:text-white transition-all border border-transparent hover:border-white/10"
                          title="Duplicar ficha"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleExportJSON(ficha)}
                          className="p-2 rounded bg-white/5 hover:bg-[#C8A04A]/10 text-[#8A8FA3] hover:text-white transition-all border border-transparent hover:border-white/10"
                          title="Exportar ficha JSON"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => onDeleteFicha(ficha.id)}
                        className="p-2 rounded bg-[#D32F2F]/10 hover:bg-[#D32F2F]/20 text-[#D32F2F] transition-all border border-transparent hover:border-[#D32F2F]/30"
                        title="Banir ficha de Arton"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Bookmarked Rules Favorites (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="border-b border-white/5 pb-3">
            <span className="text-xs text-[#C8A04A] font-serif uppercase tracking-widest block font-bold">Biblioteca Particular</span>
            <h2 className="text-2xl font-serif text-[#F5F3EE]">Favoritos do Acervo</h2>
          </div>

          {isGuest ? (
            <div className="p-5 bg-gradient-to-b from-[#C8A04A]/5 to-[#16161D]/10 border border-[#C8A04A]/20 rounded-2xl text-center text-xs space-y-2">
              <span className="text-[#C8A04A] font-serif font-bold block">Visitante Anônimo</span>
              <p className="text-[#8A8FA3] leading-relaxed">
                Crie sua conta para guardar magias, itens raros ou poderes favoritos em sua biblioteca particular permanente!
              </p>
            </div>
          ) : favoriteItems.length === 0 ? (
            <div className="p-6 text-center bg-[#16161D]/20 border border-white/5 rounded-2xl text-xs text-[#8A8FA3] space-y-2">
              <Heart className="w-8 h-8 text-gray-700 mx-auto" />
              <p className="font-serif">Nenhum conhecimento sintonizado</p>
              <span className="text-[10px] block text-[#8A8FA3]/60">Navegue pelo acervo e marque com uma estrela os poderes que deseja memorizar.</span>
            </div>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {favoriteItems.map((item) => (
                <div 
                  key={item.id}
                  className="p-3 bg-[#16161D]/40 border border-white/5 rounded-xl flex justify-between items-center gap-2 group hover:border-[#C8A04A]/30 transition-all cursor-pointer"
                  onClick={() => onViewFavoriteDetail(item)}
                >
                  <div className="truncate max-w-[70%]">
                    <span className="font-serif font-bold text-sm text-[#F5F3EE] block group-hover:text-[#C8A04A] transition-colors">{item.name}</span>
                    <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-semibold">{item.subcategory || item.category}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewFavoriteDetail(item);
                      }}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-[#8A8FA3] hover:text-[#F5F3EE]"
                      title="Ver detalhes"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFavorite(item.id);
                      }}
                      className="p-1.5 rounded bg-white/5 hover:bg-rose-500/10 text-rose-400 hover:text-rose-500"
                      title="Remover favoritos"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
