/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, Sparkles, BookOpen, ShieldAlert, Zap, Compass, Terminal, Shield, Award } from 'lucide-react';
import { AcervoItem } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  acervo: AcervoItem[];
  onSelectItem: (item: AcervoItem) => void;
}

export default function CommandPalette({ isOpen, onClose, acervo, onSelectItem }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Filter acervo based on search query
  const filtered = query.trim() === '' 
    ? acervo.slice(0, 8) // Show top items initially
    : acervo.filter(item => 
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase()) ||
        item.subcategory?.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      );

  // Listen for keyboard shortcuts
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setSelectedIndex(0);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle keys
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        onSelectItem(filtered[selectedIndex]);
        onClose();
        setQuery('');
      }
    }
  };

  // Scroll active item into view
  useEffect(() => {
    const listEl = listRef.current;
    if (listEl) {
      const activeEl = listEl.querySelector(`[data-index="${selectedIndex}"]`) as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  const getIcon = (category: string) => {
    switch (category) {
      case 'poderes': return <Award className="w-4 h-4 text-amber-500" />;
      case 'pericias': return <Shield className="w-4 h-4 text-emerald-500" />;
      case 'magias': return <Zap className="w-4 h-4 text-[#C8A04A]" />;
      case 'itens': return <Compass className="w-4 h-4 text-cyan-500" />;
      case 'lore': return <BookOpen className="w-4 h-4 text-[#D32F2F]" />;
      default: return <Sparkles className="w-4 h-4 text-gray-400" />;
    }
  };

  const getRarityBadge = (rarity: string) => {
    switch (rarity) {
      case 'lendario': return <span className="text-[10px] bg-amber-500/20 text-[#C8A04A] border border-[#C8A04A]/40 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">Lendário</span>;
      case 'raro': return <span className="text-[10px] bg-purple-500/20 text-purple-400 border border-purple-500/40 px-1.5 py-0.5 rounded uppercase font-bold">Raro</span>;
      case 'incomum': return <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/40 px-1.5 py-0.5 rounded uppercase">Incomum</span>;
      default: return <span className="text-[10px] bg-gray-500/20 text-gray-400 border border-gray-600/40 px-1.5 py-0.5 rounded uppercase">Comum</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[#0E0E12]/80 backdrop-blur-md cursor-pointer" 
        onClick={onClose}
        id="cmd-palette-backdrop"
      />

      {/* Main glass card */}
      <div 
        className="w-full max-w-2xl bg-gradient-to-b from-[#16161D]/90 to-[#0E0E12]/95 border border-[#C8A04A]/30 rounded-xl shadow-2xl shadow-red-950/30 overflow-hidden relative z-10 flex flex-col max-h-[70vh] backdrop-blur-xl transition-all duration-300"
        id="cmd-palette-container"
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#C8A04A]/20">
          <Search className="w-5 h-5 text-[#8A8FA3]" />
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-transparent border-0 outline-none focus:outline-none placeholder:text-[#8A8FA3] text-[#F5F3EE] font-sans text-base"
            placeholder="O que você procura em Arton? Magias, itens, lore..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            id="cmd-palette-input"
          />
          <div className="flex items-center gap-1 text-[10px] font-mono bg-[#16161D] border border-gray-800 text-[#8A8FA3] px-1.5 py-1 rounded">
            <span className="text-xs">ESC</span>
          </div>
        </div>

        {/* Dynamic results list */}
        <div 
          ref={listRef} 
          className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar max-h-[45vh]"
          id="cmd-palette-list"
        >
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-[#8A8FA3] flex flex-col items-center gap-2">
              <ShieldAlert className="w-8 h-8 text-[#D32F2F]/60" />
              <p className="font-sans">Nenhum tomo antigo contém este conhecimento...</p>
              <span className="text-xs text-[#8A8FA3]/70">Tente buscar por termos como "bola", "cota", "estilo", "tormenta".</span>
            </div>
          ) : (
            filtered.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  data-index={index}
                  onClick={() => {
                    onSelectItem(item);
                    onClose();
                    setQuery('');
                  }}
                  className={`flex items-start justify-between p-3 rounded-lg transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-gradient-to-r from-[#D32F2F]/20 to-[#C8A04A]/10 border-l-4 border-l-[#D32F2F] text-[#F5F3EE]' 
                      : 'hover:bg-white/5 text-[#8A8FA3] hover:text-[#F5F3EE]'
                  }`}
                  id={`cmd-palette-item-${item.id}`}
                >
                  <div className="flex gap-3 items-start max-w-[80%]">
                    <div className={`p-2 rounded-md ${isSelected ? 'bg-[#D32F2F]/20' : 'bg-[#16161D]'}`}>
                      {getIcon(item.category)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`font-sans font-medium text-sm ${isSelected ? 'text-[#F5F3EE]' : 'text-[#F5F3EE]/90'}`}>
                          {item.name}
                        </span>
                        <span className="text-[11px] text-[#8A8FA3]/70 lowercase capitalize italic">
                          ({item.subcategory || item.category})
                        </span>
                      </div>
                      <p className="text-xs text-[#8A8FA3] line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 justify-center h-full">
                    {getRarityBadge(item.rarity)}
                    {item.prerequisites && item.prerequisites.length > 0 && (
                      <span className="text-[9px] text-[#8A8FA3]/60 italic">
                        Req: {item.prerequisites[0]}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="p-3 bg-[#0E0E12] border-t border-[#C8A04A]/15 text-xs text-[#8A8FA3] flex justify-between items-center px-4 font-sans select-none">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="bg-[#16161D] border border-gray-800 text-[#F5F3EE] px-1 rounded text-[10px]">↑↓</span> Navegar
            </span>
            <span className="flex items-center gap-1">
              <span className="bg-[#16161D] border border-gray-800 text-[#F5F3EE] px-1 rounded text-[10px]">Enter</span> Detalhar
            </span>
          </div>
          <span className="text-[#C8A04A]/70 italic flex items-center gap-1 text-[11px]">
            <Terminal className="w-3.5 h-3.5" /> Grimório Instantâneo de Arton
          </span>
        </div>
      </div>
    </div>
  );
}
