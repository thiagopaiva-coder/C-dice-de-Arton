/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Sparkles, BookOpen, UserPlus, Compass, Terminal, Swords } from 'lucide-react';

interface LandingPageProps {
  onStartCreating: () => void;
  onGoToAcervo: () => void;
  onOpenLogin: () => void;
  isAuthenticated: boolean;
  currentUser: { name: string; role: string } | null;
}

export default function LandingPage({ 
  onStartCreating, onGoToAcervo, onOpenLogin, isAuthenticated, currentUser 
}: LandingPageProps) {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 space-y-20" id="landing-page">
      
      {/* Hero Grimoire Banner */}
      <div className="relative text-center max-w-3xl mx-auto space-y-6 pt-10">
        
        {/* Subtle decorative elements for grimoire aura */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-[#D32F2F]/10 blur-3xl rounded-full -z-10" />

        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#C8A04A]/10 border border-[#C8A04A]/30 rounded-full text-[11px] text-[#C8A04A] font-mono tracking-widest uppercase animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" /> O Segundo Cérebro de Arton
        </div>

        <h1 className="text-5xl md:text-6xl font-serif text-[#F5F3EE] tracking-tight leading-tight">
          Códice de <span className="text-[#D32F2F] relative inline-block">
            Arton
            <span className="absolute left-0 bottom-0.5 w-full h-[3px] bg-gradient-to-r from-[#C0392B] to-[#C8A04A] rounded" />
          </span>
        </h1>

        <p className="text-base md:text-lg text-[#8A8FA3] max-w-2xl mx-auto leading-relaxed font-sans">
          Centralize todo o acervo de Tormenta20, consulte regras em segundos com atalhos de paleta de comandos e forje suas fichas de personagem com cálculo automático e validação de pré-requisitos em tempo real.
        </p>

        {/* CTA Button Groups */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
          <button
            onClick={onStartCreating}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#C0392B] hover:bg-[#D32F2F] text-[#F5F3EE] rounded-xl font-sans font-semibold transition-all shadow-lg shadow-red-950/40 hover:scale-[1.02] flex items-center justify-center gap-2.5"
            id="landing-cta-create"
          >
            <Swords className="w-5 h-5 text-amber-400" /> Forjar Ficha de Personagem
          </button>
          
          <button
            onClick={onGoToAcervo}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#16161D]/80 hover:bg-[#16161D] text-[#F5F3EE] border border-[#C8A04A]/40 hover:border-[#C8A04A]/80 rounded-xl font-sans font-semibold transition-all backdrop-blur-md flex items-center justify-center gap-2"
            id="landing-cta-acervo"
          >
            <Search className="w-5 h-5 text-[#C8A04A]" /> Explorar Acervo
          </button>
        </div>

        {/* Command shortcut prompt helper */}
        <div className="pt-2 text-xs text-[#8A8FA3] font-mono flex items-center justify-center gap-2">
          <span>Pressione</span> 
          <span className="bg-white/5 border border-white/10 px-2 py-1 rounded text-[#F5F3EE]">Ctrl + Espaço</span> 
          <span>ou</span> 
          <span className="bg-white/5 border border-white/10 px-2 py-1 rounded text-[#F5F3EE]">Cmd + K</span> 
          <span>para busca rápida</span>
        </div>
      </div>

      {/* Feature showcase Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Card 1: Smart Acervo */}
        <div className="bg-[#16161D]/40 border border-[#C8A04A]/15 hover:border-[#C8A04A]/30 rounded-2xl p-8 backdrop-blur-md flex flex-col justify-between space-y-6 transition-all hover:-translate-y-1">
          <div className="space-y-4">
            <div className="p-3 bg-[#C8A04A]/10 border border-[#C8A04A]/30 rounded-xl w-fit text-[#C8A04A]">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-serif text-[#F5F3EE]">Grimório & Compêndio Ágil</h3>
            <p className="text-sm text-[#8A8FA3] leading-relaxed">
              Esqueça ter de folhear manuais pesados no meio de batalhas cruciais. Navegue por centenas de magias divinas ou arcanas, poderes gerais, perícias oficiais, lendas do mundo e equipamentos. Tudo organizado, com busca inteligente instantânea e tags de raridade.
            </p>
          </div>
          <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#C8A04A] font-mono">
            <span>+350 itens oficiais pré-cadastrados</span>
            <button onClick={onGoToAcervo} className="flex items-center gap-1 hover:underline">
              Explorar <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 2: Validated Sheets */}
        <div className="bg-[#16161D]/40 border border-[#C0392B]/20 hover:border-[#C0392B]/40 rounded-2xl p-8 backdrop-blur-md flex flex-col justify-between space-y-6 transition-all hover:-translate-y-1">
          <div className="space-y-4">
            <div className="p-3 bg-[#C0392B]/10 border border-[#C0392B]/30 rounded-xl w-fit text-[#D32F2F]">
              <Terminal className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-serif text-[#F5F3EE]">Cálculo & Validação Automática</h3>
            <p className="text-sm text-[#8A8FA3] leading-relaxed">
              Escolha raça, classe e origem e assista aos atributos, bônus de perícias treinadas, pontos de vida (PV) e mana (PM) serem calculados instantaneamente de acordo com as diretrizes do livro. O motor avisa caso você tente escolher um poder sem cumprir os requisitos necessários.
            </p>
          </div>
          <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#D32F2F] font-mono">
            <span>Exportação robusta para PDF & JSON</span>
            <button onClick={onStartCreating} className="flex items-center gap-1 hover:underline">
              Forjar <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Decorative quotes on Tormenta Lore */}
      <div className="text-center max-w-xl mx-auto py-6">
        <blockquote className="font-serif italic text-base text-[#8A8FA3]/80 leading-relaxed">
          "Em Arton, a ambição é mais que um desejo, é uma centelha divina concedida por Valkaria. Com o Códice de Arton em mãos, o mestre narra o destino e os jogadores dão vida às lendas."
        </blockquote>
        <span className="block mt-2.5 text-xs text-[#C8A04A] uppercase tracking-wider font-mono font-bold">— Tomo III de Deheon</span>
      </div>
    </div>
  );
}

// Minimal ArrowRight for internal CTAs
function ArrowRight({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24" 
      strokeWidth={2} 
      stroke="currentColor" 
      className={className || "w-4 h-4"}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}
