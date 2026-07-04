/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User as UserType, FichaPersonagem, AcervoItem, UserRole 
} from '../types';
import { 
  LISTA_RACAS, LISTA_CLASSES, LISTA_ORIGENS, LISTA_PERICIAS, ACERVO_OFICIAL, 
  Race, GameClass, Origin, SkillDefinition 
} from '../data/db';
import { 
  Shield, Heart, Activity, Star, Eye, Copy, ArrowRight, Save, 
  Trash2, FileDown, Upload, FileText, CheckCircle, AlertTriangle, 
  XCircle, Sparkles, BookOpen, UserCheck, Plus, Minus
} from 'lucide-react';

interface SheetCreatorProps {
  currentUser: UserType | null;
  onSaveFicha: (ficha: FichaPersonagem) => void;
  activeFicha: FichaPersonagem | null;
  onClose: () => void;
  allFichas: FichaPersonagem[];
}

export default function SheetCreator({ 
  currentUser, onSaveFicha, activeFicha, onClose, allFichas 
}: SheetCreatorProps) {
  const isGuest = !currentUser || currentUser.role === 'visitante';

  // --- Core State ---
  const [name, setName] = useState('');
  const [level, setLevel] = useState(1);
  const [selectedRaceId, setSelectedRaceId] = useState('humano');
  const [selectedClassId, setSelectedClassId] = useState('guerreiro');
  const [selectedOriginId, setSelectedOriginId] = useState('acolito');

  // Atributos Base (antes dos modificadores de raça)
  const [baseAttributes, setBaseAttributes] = useState({
    forca: 10,
    destreza: 10,
    constituicao: 10,
    inteligencia: 10,
    sabedoria: 10,
    carisma: 10
  });

  const [periciasTreinadas, setPericiasTreinadas] = useState<string[]>([]);
  const [poderesEscolhidos, setPoderesEscolhidos] = useState<string[]>([]);
  const [magiasEscolhidas, setMagiasEscolhidas] = useState<string[]>([]);
  const [equipamentoIds, setEquipamentoIds] = useState<string[]>([]);

  // Active hover/focus description context
  const [contextDescription, setContextDescription] = useState<{
    title: string;
    category: string;
    desc: string;
    effects?: string[];
    prereqs?: string[];
  } | null>(null);

  // Active section Tab
  const [activeTab, setActiveTab] = useState<'dados' | 'atributos' | 'pericias' | 'poderes' | 'magias' | 'equipamento'>('dados');

  // Load existing character if editing
  useEffect(() => {
    if (activeFicha) {
      setName(activeFicha.name);
      setLevel(activeFicha.level);
      setSelectedRaceId(activeFicha.raceId);
      setSelectedClassId(activeFicha.classId);
      setSelectedOriginId(activeFicha.originId);
      setBaseAttributes(activeFicha.atributos);
      setPericiasTreinadas(activeFicha.periciasTreinadas);
      setPoderesEscolhidos(activeFicha.poderesEscolhidos);
      setMagiasEscolhidas(activeFicha.magiasEscolhidas || []);
      setEquipamentoIds(activeFicha.equipamentoIds || []);
    } else {
      // Default reset
      setName('');
      setLevel(1);
      setSelectedRaceId('humano');
      setSelectedClassId('guerreiro');
      setSelectedOriginId('acolito');
      setBaseAttributes({
        forca: 10,
        destreza: 10,
        constituicao: 10,
        inteligencia: 10,
        sabedoria: 10,
        carisma: 10
      });
      setPericiasTreinadas([]);
      setPoderesEscolhidos([]);
      setMagiasEscolhidas([]);
      setEquipamentoIds([]);
    }
  }, [activeFicha]);

  // Handle class or race change updates for skills and spells limits
  const race = LISTA_RACAS.find(r => r.id === selectedRaceId) || LISTA_RACAS[0];
  const classe = LISTA_CLASSES.find(c => c.id === selectedClassId) || LISTA_CLASSES[0];
  const origem = LISTA_ORIGENS.find(o => o.id === selectedOriginId) || LISTA_ORIGENS[0];

  // Auto-fill mandatory skills when class changes
  useEffect(() => {
    const classDef = LISTA_CLASSES.find(c => c.id === selectedClassId);
    if (classDef) {
      setPericiasTreinadas(prev => {
        // Keep skills that are from human bonus or origin, but force mandatory class skills
        const otherSkills = prev.filter(s => !LISTA_PERICIAS.find(p => p.id === s)); 
        // Simple merge: ensure class mandatory skills are there
        const merged = Array.from(new Set([...classDef.mandatorySkills, ...prev]));
        return merged;
      });
    }
  }, [selectedClassId]);

  // --- Derived Attribute Calculation ---
  const getModifier = (val: number) => {
    return Math.floor((val - 10) / 2);
  };

  // Final attributes considering racial modifiers
  const getFinalAttributes = () => {
    return {
      forca: baseAttributes.forca + race.modifiers.forca,
      destreza: baseAttributes.destreza + race.modifiers.destreza,
      constituicao: baseAttributes.constituicao + race.modifiers.constituicao,
      inteligencia: baseAttributes.inteligencia + race.modifiers.inteligencia,
      sabedoria: baseAttributes.sabedoria + race.modifiers.sabedoria,
      carisma: baseAttributes.carisma + race.modifiers.carisma,
    };
  };

  const finalAttrs = getFinalAttributes();
  const modFor = getModifier(finalAttrs.forca);
  const modDes = getModifier(finalAttrs.destreza);
  const modCon = getModifier(finalAttrs.constituicao);
  const modInt = getModifier(finalAttrs.inteligencia);
  const modSab = getModifier(finalAttrs.sabedoria);
  const modCar = getModifier(finalAttrs.carisma);

  const getModValue = (attr: keyof typeof finalAttrs) => {
    return getModifier(finalAttrs[attr]);
  };

  // Max selectable skills count
  // Formula: class base selectable skills + INT modifier + (1 if Human)
  const maxClassSelectable = classe.skillsPerLevel;
  const humanExtraSkill = selectedRaceId === 'humano' ? 1 : 0;
  const maxSelectableSkills = Math.max(0, maxClassSelectable + modInt + humanExtraSkill);

  const selectableClassSkillsList = LISTA_PERICIAS.filter(p => 
    classe.selectableSkills.includes(p.id) && !classe.mandatorySkills.includes(p.id)
  );

  // Maximum Powers allowed: usually Level + 1 if Human
  const humanExtraPower = selectedRaceId === 'humano' ? 1 : 0;
  const maxPowersAllowed = level + humanExtraPower;

  // Maximum Spells: if spellcasting class (arcanista/clerigo), Level * 2 + INT/SAB. Qareen gets +1
  const isSpellcaster = selectedClassId === 'arcanista' || selectedClassId === 'clerigo';
  const castingMod = selectedClassId === 'arcanista' ? modInt : modSab;
  const qareenExtraSpell = selectedRaceId === 'qareen' ? 1 : 0;
  const maxSpellsAllowed = isSpellcaster ? Math.max(2, level * 2 + castingMod + qareenExtraSpell) : qareenExtraSpell;

  // --- Derived Combat Statistics ---
  // PV: Class Initial + CON mod + (Level - 1) * (Class Per Level + CON mod) + Anão bonus (3 per level) + Vitalidade power (+1 per level)
  const isAnao = selectedRaceId === 'anao';
  const hasVitalidadePower = poderesEscolhidos.includes('vitalidade');
  const anaoBonus = isAnao ? (3 * level) : 0;
  const vitalidadeBonus = hasVitalidadePower ? (1 * level) : 0;
  
  const initialPVValue = classe.initialPV + modCon;
  const levelUpPVValue = Math.max(1, classe.levelPV + modCon);
  const derivedPV = initialPVValue + (level - 1) * levelUpPVValue + anaoBonus + vitalidadeBonus;

  // PM: Class Initial + (Level - 1) * Class Per Level + Elfo/Qareen bonus + Mente Arcana (+1 per level)
  const isElfo = selectedRaceId === 'elfo';
  const isQareen = selectedRaceId === 'qareen';
  const elfoBonus = isElfo ? (2 * level) : 0;
  const qareenBonus = isQareen ? (1 * level) : 0;
  const hasMenteArcana = poderesEscolhidos.includes('mente-arcana');
  const menteArcanaBonus = hasMenteArcana ? (1 * level) : 0;

  const derivedPM = (classe.initialPM) + (level - 1) * (classe.levelPM) + elfoBonus + qareenBonus + menteArcanaBonus;

  // Defesa: 10 + Metade do Nível + DES + Equipamento Armadura + Equipamento Escudo + Esquiva power (+2)
  const levelBonusDef = Math.floor(level / 2);
  const hasCotaMalha = equipamentoIds.includes('cota-malha');
  const hasEscudoPesado = equipamentoIds.includes('escudo-pesado');
  const hasEsquivaPower = poderesEscolhidos.includes('esquiva');

  const armorDefense = hasCotaMalha ? 5 : 0;
  const shieldDefense = hasEscudoPesado ? 2 : 0;
  const esquivaDefense = hasEsquivaPower ? 2 : 0;
  const derivedDefesa = 10 + levelBonusDef + modDes + armorDefense + shieldDefense + esquivaDefense;

  // --- Prerequisites Validator ---
  const validatePowerPrereq = (powerId: string): { status: 'atendido' | 'falta' | 'bloqueado'; reason: string } => {
    const power = ACERVO_OFICIAL.find(p => p.id === powerId);
    if (!power || !power.prerequisites || power.prerequisites.length === 0) {
      return { status: 'atendido', reason: 'Nenhum pré-requisito necessário.' };
    }

    for (const req of power.prerequisites) {
      if (req.includes('FOR')) {
        const val = parseInt(req.replace(/\D/g, ''), 10);
        if (finalAttrs.forca < val) {
          return { status: 'bloqueado', reason: `Requer Força ${val} (Atual: ${finalAttrs.forca})` };
        }
      }
      if (req.includes('DES')) {
        const val = parseInt(req.replace(/\D/g, ''), 10);
        if (finalAttrs.destreza < val) {
          return { status: 'bloqueado', reason: `Requer Destreza ${val} (Atual: ${finalAttrs.destreza})` };
        }
      }
      if (req.includes('CON')) {
        const val = parseInt(req.replace(/\D/g, ''), 10);
        if (finalAttrs.constituicao < val) {
          return { status: 'bloqueado', reason: `Requer Constituição ${val} (Atual: ${finalAttrs.constituicao})` };
        }
      }
      if (req.includes('INT')) {
        const val = parseInt(req.replace(/\D/g, ''), 10);
        if (finalAttrs.inteligencia < val) {
          return { status: 'bloqueado', reason: `Requer Inteligência ${val} (Atual: ${finalAttrs.inteligencia})` };
        }
      }
      if (req.includes('Treinado em Luta')) {
        if (!periciasTreinadas.includes('luta')) {
          return { status: 'falta', reason: 'Requer treinamento na perícia Luta.' };
        }
      }
      if (req.includes('Treinado em Pontaria')) {
        if (!periciasTreinadas.includes('pontaria')) {
          return { status: 'falta', reason: 'Requer treinamento na perícia Pontaria.' };
        }
      }
      if (req.includes('Treinado em Luta ou Pontaria')) {
        if (!periciasTreinadas.includes('luta') && !periciasTreinadas.includes('pontaria')) {
          return { status: 'falta', reason: 'Requer treinamento em Luta ou Pontaria.' };
        }
      }
      if (req.includes('Treinado em Misticismo')) {
        if (!periciasTreinadas.includes('misticismo')) {
          return { status: 'falta', reason: 'Requer treinamento na perícia Misticismo.' };
        }
      }
      if (req.includes('1º Círculo')) {
        if (!isSpellcaster && selectedRaceId !== 'qareen') {
          return { status: 'bloqueado', reason: 'Requer habilidade de conjurar magias de 1º círculo.' };
        }
      }
      if (req.includes('2º Círculo')) {
        if (level < 5 || !isSpellcaster) {
          return { status: 'bloqueado', reason: 'Requer nível 5 e classe conjuradora.' };
        }
      }
    }

    return { status: 'atendido', reason: 'Todos os pré-requisitos atendidos!' };
  };

  // Helper lists from Acervo
  const totalPowers = ACERVO_OFICIAL.filter(item => item.category === 'poderes');
  const totalSpells = ACERVO_OFICIAL.filter(item => item.category === 'magias');
  const totalEquipment = ACERVO_OFICIAL.filter(item => item.category === 'itens');

  // Trigger hover updates to show contextual descriptions
  const showContext = (item: any, catName: string) => {
    setContextDescription({
      title: item.name,
      category: item.subcategory || catName,
      desc: item.description,
      effects: item.effects,
      prereqs: item.prerequisites
    });
  };

  const handleSave = () => {
    if (!name.trim()) {
      alert('Por favor, dê um nome ao seu herói!');
      return;
    }

    const fichaToSave: FichaPersonagem = {
      id: activeFicha?.id || 'ficha_' + Date.now(),
      userId: currentUser?.email || 'visitante',
      name,
      raceId: selectedRaceId,
      classId: selectedClassId,
      originId: selectedOriginId,
      level,
      atributos: baseAttributes,
      periciasTreinadas,
      poderesEscolhidos,
      magiasEscolhidas,
      equipamentoIds,
      createdAt: activeFicha?.createdAt || new Date().toISOString(),
      isFavorite: activeFicha?.isFavorite || false
    };

    onSaveFicha(fichaToSave);
  };

  // Export JSON file
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      name,
      level,
      raceId: selectedRaceId,
      classId: selectedClassId,
      originId: selectedOriginId,
      atributos: baseAttributes,
      periciasTreinadas,
      poderesEscolhidos,
      magiasEscolhidas,
      equipamentoIds
    }, null, 2));
    
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${name || 'Ficha_Tormenta20'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON file
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.name) setName(parsed.name);
          if (parsed.level) setLevel(parsed.level);
          if (parsed.raceId) setSelectedRaceId(parsed.raceId);
          if (parsed.classId) setSelectedClassId(parsed.classId);
          if (parsed.originId) setSelectedOriginId(parsed.originId);
          if (parsed.atributos) setBaseAttributes(parsed.atributos);
          if (parsed.periciasTreinadas) setPericiasTreinadas(parsed.periciasTreinadas);
          if (parsed.poderesEscolhidos) setPoderesEscolhidos(parsed.poderesEscolhidos);
          if (parsed.magiasEscolhidas) setMagiasEscolhidas(parsed.magiasEscolhidas);
          if (parsed.equipamentoIds) setEquipamentoIds(parsed.equipamentoIds);
        } catch (err) {
          alert('Erro ao decodificar arquivo JSON de Tormenta20!');
        }
      };
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8" id="sheet-creator-view">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <span className="text-[#C8A04A] font-serif text-sm tracking-widest uppercase flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" /> Forjador de Heróis de Arton
          </span>
          <h1 className="text-3xl font-serif text-[#F5F3EE] mt-1">
            {activeFicha ? `Reformulando ${name || 'Herói'}` : 'Criar Nova Lenda'}
          </h1>
        </div>

        {/* Action button bar */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <label className="flex items-center gap-2 bg-[#16161D]/70 border border-[#C8A04A]/30 hover:border-[#C8A04A] px-3 py-2 rounded-lg text-xs text-[#F5F3EE] cursor-pointer transition-all">
            <Upload className="w-3.5 h-3.5 text-[#C8A04A]" />
            Importar JSON
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>

          <button 
            onClick={handleExportJSON}
            className="flex items-center gap-2 bg-[#16161D]/70 border border-[#C8A04A]/30 hover:border-[#C8A04A] px-3 py-2 rounded-lg text-xs text-[#F5F3EE] transition-all"
            title="Exportar no formato portátil de Tormenta20"
          >
            <FileDown className="w-3.5 h-3.5 text-[#C8A04A]" /> Exportar JSON
          </button>

          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-[#16161D]/70 border border-gray-800 hover:border-gray-700 px-3 py-2 rounded-lg text-xs text-[#8A8FA3] hover:text-[#F5F3EE] transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-[#8A8FA3]" /> Imprimir / PDF
          </button>

          {!isGuest ? (
            <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-[#C0392B] hover:bg-[#D32F2F] text-white px-5 py-2 rounded-lg text-sm font-sans font-medium transition-all shadow-md shadow-red-950/20 ml-auto md:ml-0"
              id="save-sheet-btn"
            >
              <Save className="w-4 h-4" /> Salvar Ficha
            </button>
          ) : (
            <div className="text-xs bg-[#E0A030]/10 border border-[#E0A030]/30 rounded-lg p-2 text-[#E0A030] flex items-center gap-2 ml-auto md:ml-0">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>Modo Teste (Logue para Salvar)</span>
            </div>
          )}

          <button
            onClick={onClose}
            className="text-xs text-[#8A8FA3] hover:text-white px-3 py-2 border border-transparent hover:border-gray-800 rounded-lg transition-all"
          >
            Voltar
          </button>
        </div>
      </div>

      {/* Main Grid: Left is editor form, Right is static derived preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Editors (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Glass Navigation tabs */}
          <div className="flex overflow-x-auto gap-1.5 p-1 bg-[#16161D]/80 border border-white/5 rounded-xl backdrop-blur-md">
            <button
              onClick={() => setActiveTab('dados')}
              className={`flex-1 text-center py-2 px-3 text-xs rounded-lg font-sans font-medium transition-all whitespace-nowrap ${
                activeTab === 'dados' 
                  ? 'bg-[#C0392B]/25 text-[#F5F3EE] border border-[#C0392B]/40' 
                  : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
              }`}
            >
              1. Raça & Classe
            </button>
            <button
              onClick={() => setActiveTab('atributos')}
              className={`flex-1 text-center py-2 px-3 text-xs rounded-lg font-sans font-medium transition-all whitespace-nowrap ${
                activeTab === 'atributos' 
                  ? 'bg-[#C0392B]/25 text-[#F5F3EE] border border-[#C0392B]/40' 
                  : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
              }`}
            >
              2. Atributos
            </button>
            <button
              onClick={() => setActiveTab('pericias')}
              className={`flex-1 text-center py-2 px-3 text-xs rounded-lg font-sans font-medium transition-all whitespace-nowrap ${
                activeTab === 'pericias' 
                  ? 'bg-[#C0392B]/25 text-[#F5F3EE] border border-[#C0392B]/40' 
                  : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
              }`}
            >
              3. Perícias ({periciasTreinadas.length}/{classe.mandatorySkills.length + maxSelectableSkills})
            </button>
            <button
              onClick={() => setActiveTab('poderes')}
              className={`flex-1 text-center py-2 px-3 text-xs rounded-lg font-sans font-medium transition-all whitespace-nowrap ${
                activeTab === 'poderes' 
                  ? 'bg-[#C0392B]/25 text-[#F5F3EE] border border-[#C0392B]/40' 
                  : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
              }`}
            >
              4. Poderes ({poderesEscolhidos.length}/{maxPowersAllowed})
            </button>
            <button
              onClick={() => setActiveTab('magias')}
              className={`flex-1 text-center py-2 px-3 text-xs rounded-lg font-sans font-medium transition-all whitespace-nowrap ${
                activeTab === 'magias' 
                  ? 'bg-[#C0392B]/25 text-[#F5F3EE] border border-[#C0392B]/40' 
                  : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
              }`}
            >
              5. Magias ({magiasEscolhidas.length}/{maxSpellsAllowed})
            </button>
            <button
              onClick={() => setActiveTab('equipamento')}
              className={`flex-1 text-center py-2 px-3 text-xs rounded-lg font-sans font-medium transition-all whitespace-nowrap ${
                activeTab === 'equipamento' 
                  ? 'bg-[#C0392B]/25 text-[#F5F3EE] border border-[#C0392B]/40' 
                  : 'text-[#8A8FA3] hover:text-[#F5F3EE] hover:bg-white/5'
              }`}
            >
              6. Equipamento
            </button>
          </div>

          {/* Tab 1: Dados Básicos, Raça, Classe, Origem */}
          {activeTab === 'dados' && (
            <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md space-y-6">
              <h2 className="text-lg font-serif text-[#C8A04A] border-b border-[#C8A04A]/20 pb-2">Identidade e Caminho de Vida</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs text-[#8A8FA3] mb-1.5 uppercase tracking-wider">Nome do Personagem</label>
                  <input
                    type="text"
                    className="w-full bg-[#0E0E12]/80 border border-[#C8A04A]/30 focus:border-[#D32F2F] rounded-lg px-4 py-2.5 text-[#F5F3EE] outline-none"
                    placeholder="Ex: Alhandra, Sszzaas..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    id="char-name-input"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#8A8FA3] mb-1.5 uppercase tracking-wider">Nível (1 a 20)</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    className="w-full bg-[#0E0E12]/80 border border-[#C8A04A]/30 focus:border-[#D32F2F] rounded-lg px-4 py-2.5 text-[#F5F3EE] outline-none"
                    value={level}
                    onChange={(e) => setLevel(Math.min(20, Math.max(1, parseInt(e.target.value) || 1)))}
                    id="char-level-input"
                  />
                </div>
              </div>

              {/* Race Selector */}
              <div>
                <label className="block text-xs text-[#8A8FA3] mb-2 uppercase tracking-wider">Selecione uma Raça</label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {LISTA_RACAS.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedRaceId(r.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedRaceId === r.id 
                          ? 'bg-[#C0392B]/10 border-[#C0392B] text-[#F5F3EE]' 
                          : 'bg-[#0E0E12]/60 border-white/5 text-[#8A8FA3] hover:border-white/10 hover:text-[#F5F3EE]'
                      }`}
                    >
                      <span className="block font-serif text-sm font-semibold">{r.name}</span>
                      <span className="text-[10px] text-[#8A8FA3] mt-1 line-clamp-1">
                        {r.traits[0]}
                      </span>
                    </button>
                  ))}
                </div>
                {/* Active Race Bio Card */}
                <div className="mt-3 p-4 bg-[#0E0E12]/50 border border-white/5 rounded-xl text-xs space-y-1">
                  <span className="text-[#C8A04A] font-medium font-serif">{race.name}</span>
                  <p className="text-[#8A8FA3]">{race.description}</p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {race.traits.map((t, idx) => (
                      <span key={idx} className="bg-white/5 px-2 py-0.5 rounded text-[10px] text-[#F5F3EE]">{t}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Class Selector */}
              <div>
                <label className="block text-xs text-[#8A8FA3] mb-2 uppercase tracking-wider">Selecione uma Classe</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {LISTA_CLASSES.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedClassId(c.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedClassId === c.id 
                          ? 'bg-[#C0392B]/10 border-[#C0392B] text-[#F5F3EE]' 
                          : 'bg-[#0E0E12]/60 border-white/5 text-[#8A8FA3] hover:border-white/10 hover:text-[#F5F3EE]'
                      }`}
                    >
                      <span className="block font-serif text-sm font-semibold">{c.name}</span>
                      <span className="text-[10px] text-[#8A8FA3] mt-1">
                        PV: {c.initialPV} + CON
                      </span>
                    </button>
                  ))}
                </div>
                {/* Active Class Bio Card */}
                <div className="mt-3 p-4 bg-[#0E0E12]/50 border border-white/5 rounded-xl text-xs space-y-1">
                  <span className="text-[#C8A04A] font-medium font-serif">{classe.name}</span>
                  <p className="text-[#8A8FA3]">{classe.description}</p>
                  <div className="pt-2 grid grid-cols-2 gap-2 text-[10px]">
                    <div className="text-[#8A8FA3]">
                      PV Inicial: <strong className="text-[#F5F3EE]">{classe.initialPV} + CON</strong> (Ganho: {classe.levelPV} + CON)
                    </div>
                    <div className="text-[#8A8FA3]">
                      PM Inicial: <strong className="text-[#F5F3EE]">{classe.initialPM}</strong> (Ganho: {classe.levelPM})
                    </div>
                  </div>
                </div>
              </div>

              {/* Origin Selector */}
              <div>
                <label className="block text-xs text-[#8A8FA3] mb-2 uppercase tracking-wider">Origem do Personagem</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {LISTA_ORIGENS.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => setSelectedOriginId(o.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedOriginId === o.id 
                          ? 'bg-[#C0392B]/10 border-[#C0392B] text-[#F5F3EE]' 
                          : 'bg-[#0E0E12]/60 border-white/5 text-[#8A8FA3] hover:border-white/10 hover:text-[#F5F3EE]'
                      }`}
                    >
                      <span className="block font-serif text-sm font-semibold">{o.name}</span>
                      <span className="text-[10px] text-[#8A8FA3] mt-1 line-clamp-1">
                        Poder: {o.originPower}
                      </span>
                    </button>
                  ))}
                </div>
                {/* Active Origin Bio Card */}
                <div className="mt-3 p-4 bg-[#0E0E12]/50 border border-white/5 rounded-xl text-xs space-y-1">
                  <span className="text-[#C8A04A] font-medium font-serif">{origem.name}</span>
                  <p className="text-[#8A8FA3]">{origem.description}</p>
                  <div className="pt-1 text-[#8A8FA3]">
                    Poder Inicial: <strong className="text-[#C8A04A] font-medium">{origem.originPower}</strong> — {origem.originPowerDesc}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Atributos Básicos com + e - */}
          {activeTab === 'atributos' && (
            <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md space-y-6">
              <div className="flex justify-between items-center border-b border-[#C8A04A]/20 pb-2">
                <h2 className="text-lg font-serif text-[#C8A04A]">Definição de Atributos</h2>
                <span className="text-[11px] text-[#8A8FA3] font-mono">Os bônus de raça ({race.name}) são aplicados dinamicamente.</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(Object.keys(baseAttributes) as Array<keyof typeof baseAttributes>).map((attr) => {
                  const val = baseAttributes[attr];
                  const racialMod = race.modifiers[attr];
                  const finalVal = val + racialMod;
                  const mod = getModifier(finalVal);

                  const displayName = {
                    forca: 'Força (FOR)',
                    destreza: 'Destreza (DES)',
                    constituicao: 'Constituição (CON)',
                    inteligencia: 'Inteligência (INT)',
                    sabedoria: 'Sabedoria (SAB)',
                    carisma: 'Carisma (CAR)'
                  }[attr];

                  const desc = {
                    forca: 'Dano físico, carga máxima e testes de Atletismo.',
                    destreza: 'Defesa base, reflexos, iniciativa e ataques à distância.',
                    constituicao: 'Sua vitalidade, fortitude e pontos de vida totais.',
                    inteligencia: 'Quantidade de perícias treinadas adicionais e misticismo.',
                    sabedoria: 'Percepção de perigo, força de vontade e cura divina.',
                    carisma: 'Capacidade de liderança, persuasão e magias arcanas.'
                  }[attr];

                  return (
                    <div 
                      key={attr}
                      className="p-4 bg-[#0E0E12]/60 border border-white/5 rounded-xl flex items-center justify-between"
                    >
                      <div className="space-y-0.5 max-w-[65%]">
                        <span className="font-serif text-sm font-semibold text-[#F5F3EE]">{displayName}</span>
                        <p className="text-[10px] text-[#8A8FA3] leading-snug">{desc}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[10px] text-[#8A8FA3]">Base: {val}</span>
                          {racialMod !== 0 && (
                            <span className={`text-[10px] font-semibold ${racialMod > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                              Raça: {racialMod > 0 ? `+${racialMod}` : racialMod}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Minus */}
                        <button
                          onClick={() => setBaseAttributes(prev => ({
                            ...prev,
                            [attr]: Math.max(8, prev[attr] - 1)
                          }))}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#8A8FA3] hover:text-white transition-all"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>

                        <div className="text-center min-w-[32px]">
                          <span className="block font-sans text-xl font-bold text-[#F5F3EE]">{finalVal}</span>
                          <span className="text-xs text-[#C8A04A] font-mono font-medium">
                            {mod >= 0 ? `+${mod}` : mod}
                          </span>
                        </div>

                        {/* Plus */}
                        <button
                          onClick={() => setBaseAttributes(prev => ({
                            ...prev,
                            [attr]: Math.min(20, prev[attr] + 1)
                          }))}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#8A8FA3] hover:text-white transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 3: Perícias */}
          {activeTab === 'pericias' && (
            <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md space-y-6">
              <div className="flex justify-between items-center border-b border-[#C8A04A]/20 pb-2">
                <div>
                  <h2 className="text-lg font-serif text-[#C8A04A]">Perícias Treinadas</h2>
                  <p className="text-[11px] text-[#8A8FA3] mt-0.5">
                    Selecione suas perícias adicionais de acordo com sua classe e inteligência.
                  </p>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-[#8A8FA3] font-mono uppercase">Capacidade Extra</span>
                  <span className="text-sm font-bold text-[#F5F3EE] font-mono">
                    {periciasTreinadas.filter(id => !classe.mandatorySkills.includes(id)).length} / {maxSelectableSkills}
                  </span>
                </div>
              </div>

              {/* Auto mandatory list */}
              <div className="space-y-2">
                <span className="text-xs text-[#8A8FA3] uppercase tracking-wider block">Perícias Obrigatórias da Classe ({classe.name})</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {classe.mandatorySkills.map((mId) => {
                    const skill = LISTA_PERICIAS.find(p => p.id === mId);
                    if (!skill) return null;
                    return (
                      <div 
                        key={skill.id}
                        className="p-3 bg-gradient-to-r from-emerald-950/10 to-[#16161D]/40 border border-emerald-500/20 rounded-xl flex justify-between items-center text-xs"
                      >
                        <div>
                          <span className="font-semibold text-emerald-400 font-serif">{skill.name}</span>
                          <span className="text-[#8A8FA3] block text-[10px] italic">Automática de classe</span>
                        </div>
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded uppercase font-semibold">TÓPICO</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Optional Class selectable list */}
              <div className="space-y-3 pt-2">
                <span className="text-xs text-[#8A8FA3] uppercase tracking-wider block">Escolha as perícias opcionais da sua mesa</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                  {selectableClassSkillsList.map((skill) => {
                    const isTrained = periciasTreinadas.includes(skill.id);
                    const classSelectableCount = periciasTreinadas.filter(id => !classe.mandatorySkills.includes(id)).length;
                    const canSelect = isTrained || classSelectableCount < maxSelectableSkills;

                    return (
                      <div
                        key={skill.id}
                        onMouseEnter={() => showContext(skill, 'pericias')}
                        className={`p-3 rounded-xl border transition-all flex justify-between items-center cursor-pointer ${
                          isTrained 
                            ? 'bg-gradient-to-r from-emerald-950/10 to-[#16161D]/60 border-emerald-500 text-white' 
                            : 'bg-[#0E0E12]/50 border-white/5 text-[#8A8FA3] hover:border-white/10'
                        } ${!canSelect && !isTrained ? 'opacity-55' : ''}`}
                        onClick={() => {
                          if (isTrained) {
                            setPericiasTreinadas(prev => prev.filter(p => p !== skill.id));
                          } else if (canSelect) {
                            setPericiasTreinadas(prev => [...prev, skill.id]);
                          }
                        }}
                      >
                        <div>
                          <span className={`font-medium font-serif text-sm ${isTrained ? 'text-emerald-400' : 'text-[#F5F3EE]'}`}>{skill.name}</span>
                          <span className="text-[10px] text-[#8A8FA3] block lowercase capitalize">Atributo: {skill.attribute}</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={isTrained}
                          readOnly
                          className="accent-emerald-500 w-4 h-4 cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Poderes */}
          {activeTab === 'poderes' && (
            <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md space-y-6">
              <div className="flex justify-between items-center border-b border-[#C8A04A]/20 pb-2">
                <div>
                  <h2 className="text-lg font-serif text-[#C8A04A]">Poderes Escolhidos</h2>
                  <p className="text-[11px] text-[#8A8FA3] mt-0.5">
                    O Códice valida seus pré-requisitos em tempo real.
                  </p>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-[#8A8FA3] font-mono uppercase">Capacidade Máxima</span>
                  <span className="text-sm font-bold text-[#F5F3EE] font-mono">
                    {poderesEscolhidos.length} / {maxPowersAllowed}
                  </span>
                </div>
              </div>

              {/* Selected List with Validation Indicators */}
              {poderesEscolhidos.length > 0 && (
                <div className="space-y-2 p-3 bg-white/5 border border-white/5 rounded-xl">
                  <span className="text-[11px] text-[#8A8FA3] uppercase block font-medium">Lista de Validação:</span>
                  {poderesEscolhidos.map((pId) => {
                    const power = ACERVO_OFICIAL.find(p => p.id === pId);
                    if (!power) return null;
                    const validation = validatePowerPrereq(pId);

                    return (
                      <div 
                        key={pId} 
                        className="flex items-center justify-between p-2.5 bg-[#0E0E12]/50 border border-white/5 rounded-lg text-xs"
                      >
                        <div className="flex items-center gap-2">
                          {validation.status === 'atendido' && <CheckCircle className="w-4 h-4 text-[#3FB068] flex-shrink-0" />}
                          {validation.status === 'falta' && <AlertTriangle className="w-4 h-4 text-[#E0A030] flex-shrink-0" />}
                          {validation.status === 'bloqueado' && <XCircle className="w-4 h-4 text-[#D32F2F] flex-shrink-0" />}
                          
                          <div>
                            <span className="font-serif font-medium text-[#F5F3EE]">{power.name}</span>
                            <span className="block text-[10px] text-[#8A8FA3]">
                              {validation.status === 'atendido' ? 'Requisitos ok' : validation.reason}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => setPoderesEscolhidos(prev => prev.filter(p => p !== pId))}
                          className="text-[#8A8FA3] hover:text-[#D32F2F] transition-all p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Selector List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                {totalPowers.map((power) => {
                  const isSelected = poderesEscolhidos.includes(power.id);
                  const canSelect = isSelected || poderesEscolhidos.length < maxPowersAllowed;
                  const validation = validatePowerPrereq(power.id);

                  return (
                    <div
                      key={power.id}
                      onMouseEnter={() => showContext(power, 'poderes')}
                      className={`p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                        isSelected 
                          ? 'bg-[#C0392B]/10 border-[#C0392B] text-[#F5F3EE]' 
                          : 'bg-[#0E0E12]/50 border-white/5 text-[#8A8FA3] hover:border-white/10'
                      } ${!canSelect && !isSelected ? 'opacity-55' : ''}`}
                      onClick={() => {
                        if (isSelected) {
                          setPoderesEscolhidos(prev => prev.filter(p => p !== power.id));
                        } else if (canSelect) {
                          setPoderesEscolhidos(prev => [...prev, power.id]);
                        }
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className={`font-serif text-sm font-semibold ${isSelected ? 'text-[#D32F2F]' : 'text-[#F5F3EE]'}`}>{power.name}</span>
                          <span className="block text-[10px] text-[#8A8FA3]">{power.subcategory}</span>
                        </div>
                        {/* Status tag */}
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          validation.status === 'atendido' ? 'bg-[#3FB068]/20 text-[#3FB068]' :
                          validation.status === 'falta' ? 'bg-[#E0A030]/20 text-[#E0A030]' : 'bg-[#D32F2F]/20 text-[#D32F2F]'
                        }`}>
                          {validation.status}
                        </span>
                      </div>
                      
                      <p className="text-xs text-[#8A8FA3] line-clamp-2 mt-2">
                        {power.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 5: Magias */}
          {activeTab === 'magias' && (
            <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md space-y-6">
              <div className="flex justify-between items-center border-b border-[#C8A04A]/20 pb-2">
                <div>
                  <h2 className="text-lg font-serif text-[#C8A04A]">Conhecimento Místico (Magias)</h2>
                  <p className="text-[11px] text-[#8A8FA3] mt-0.5">
                    Selecione suas magias conhecidas de primeiro e segundo círculo.
                  </p>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-[#8A8FA3] font-mono uppercase">Vagas</span>
                  <span className="text-sm font-bold text-[#F5F3EE] font-mono">
                    {magiasEscolhidas.length} / {maxSpellsAllowed}
                  </span>
                </div>
              </div>

              {!isSpellcaster && selectedRaceId !== 'qareen' ? (
                <div className="p-8 text-center text-[#8A8FA3] flex flex-col items-center gap-3 bg-[#0E0E12]/50 rounded-xl border border-white/5">
                  <BookOpen className="w-10 h-10 text-[#C8A04A]/40" />
                  <p className="font-serif">Seu caminho não possui afinidade mística natural.</p>
                  <span className="text-xs text-[#8A8FA3]/70">Guerreiros e Ladinos não conjuram magias por padrão, exceto com traços da raça Qareen ou poderes específicos.</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto pr-1">
                  {totalSpells.map((spell) => {
                    const isSelected = magiasEscolhidas.includes(spell.id);
                    const canSelect = isSelected || magiasEscolhidas.length < maxSpellsAllowed;

                    return (
                      <div
                        key={spell.id}
                        onMouseEnter={() => showContext(spell, 'magias')}
                        className={`p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                          isSelected 
                            ? 'bg-[#C0392B]/10 border-[#C0392B] text-[#F5F3EE]' 
                            : 'bg-[#0E0E12]/50 border-white/5 text-[#8A8FA3] hover:border-white/10'
                        } ${!canSelect && !isSelected ? 'opacity-55' : ''}`}
                        onClick={() => {
                          if (isSelected) {
                            setMagiasEscolhidas(prev => prev.filter(m => m !== spell.id));
                          } else if (canSelect) {
                            setMagiasEscolhidas(prev => [...prev, spell.id]);
                          }
                        }}
                      >
                        <div>
                          <div className="flex justify-between">
                            <span className={`font-serif text-sm font-semibold ${isSelected ? 'text-[#D32F2F]' : 'text-[#F5F3EE]'}`}>{spell.name}</span>
                            <span className="text-[9px] bg-amber-500/10 text-[#C8A04A] px-1.5 py-0.5 rounded font-mono">
                              {spell.prerequisites ? spell.prerequisites[0] : ''}
                            </span>
                          </div>
                          <span className="block text-[10px] text-[#8A8FA3] italic">{spell.subcategory}</span>
                        </div>
                        <p className="text-xs text-[#8A8FA3] line-clamp-2 mt-2">
                          {spell.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab 6: Equipamentos */}
          {activeTab === 'equipamento' && (
            <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md space-y-6">
              <div className="border-b border-[#C8A04A]/20 pb-2">
                <h2 className="text-lg font-serif text-[#C8A04A]">Arsenal de Viagem (Equipamento)</h2>
                <p className="text-[11px] text-[#8A8FA3] mt-0.5">
                  Sua armadura, escudo e armas modificam sua Defesa e Poder de Combate nos cálculos finais.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto pr-1">
                {totalEquipment.map((item) => {
                  const isEquipped = equipamentoIds.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      onMouseEnter={() => showContext(item, 'itens')}
                      className={`p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                        isEquipped 
                          ? 'bg-[#C0392B]/10 border-[#C0392B] text-[#F5F3EE]' 
                          : 'bg-[#0E0E12]/50 border-white/5 text-[#8A8FA3] hover:border-white/10'
                      }`}
                      onClick={() => {
                        if (isEquipped) {
                          setEquipamentoIds(prev => prev.filter(e => e !== item.id));
                        } else {
                          setEquipamentoIds(prev => [...prev, item.id]);
                        }
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className={`font-serif text-sm font-semibold ${isEquipped ? 'text-[#D32F2F]' : 'text-[#F5F3EE]'}`}>{item.name}</span>
                          <span className="block text-[10px] text-[#8A8FA3]">{item.subcategory}</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={isEquipped}
                          readOnly
                          className="accent-[#C0392B] w-4 h-4 cursor-pointer"
                        />
                      </div>
                      
                      <p className="text-xs text-[#8A8FA3] line-clamp-2 mt-2">
                        {item.description}
                      </p>

                      {item.effects && (
                        <div className="mt-2 pt-1 border-t border-white/5 flex gap-1.5 flex-wrap">
                          {item.effects.map((eff, idx) => (
                            <span key={idx} className="text-[9px] bg-white/5 px-1.5 py-0.5 rounded text-[#F5F3EE]">{eff}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Context Display Card (Floating rule detail on selection/hover) */}
          {contextDescription && (
            <div className="p-4 bg-gradient-to-r from-[#16161D]/80 to-[#0E0E12]/90 border border-[#C8A04A]/20 rounded-xl space-y-2 backdrop-blur-md">
              <div className="flex justify-between items-center">
                <span className="text-[#C8A04A] font-serif text-sm font-bold flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-500" /> {contextDescription.title}
                </span>
                <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider">{contextDescription.category}</span>
              </div>
              <p className="text-xs text-[#8A8FA3] leading-relaxed">{contextDescription.desc}</p>
              {contextDescription.effects && contextDescription.effects.length > 0 && (
                <div className="space-y-1 pt-1 border-t border-white/5">
                  <span className="text-[10px] text-[#C8A04A] font-semibold block uppercase">Efeitos de Regra:</span>
                  {contextDescription.effects.map((e, idx) => (
                    <span key={idx} className="block text-[11px] text-gray-300">• {e}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right column: Derived Sheet preview (4 cols) - STICKY */}
        <div className="lg:col-span-4 lg:sticky lg:top-6 space-y-6" id="derived-sheet-preview">
          {/* Main stats visual summary */}
          <div className="bg-gradient-to-b from-[#16161D]/90 to-[#0E0E12]/95 border-2 border-[#C8A04A]/30 rounded-2xl p-6 backdrop-blur-xl shadow-xl shadow-red-950/20 space-y-6">
            <div className="text-center pb-4 border-b border-[#C8A04A]/20">
              <span className="text-[10px] text-[#C8A04A] tracking-widest uppercase font-mono">Tomo de Ficha</span>
              <h3 className="text-xl font-serif font-bold text-[#F5F3EE] mt-0.5 truncate">{name || 'Herói Sem Nome'}</h3>
              <p className="text-xs text-[#8A8FA3] mt-0.5">
                {race.name} • {classe.name} (Nível {level})
              </p>
            </div>

            {/* Derived Grid: PV, PM, Defesa */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-rose-950/10 border border-rose-900/30 rounded-xl p-3 text-center flex flex-col justify-between h-20">
                <div className="flex justify-center text-rose-500"><Heart className="w-4 h-4" /></div>
                <span className="block text-[10px] text-[#8A8FA3] uppercase font-mono tracking-wider">PV Máx</span>
                <span className="block text-lg font-bold text-rose-400 font-mono">{derivedPV}</span>
              </div>

              <div className="bg-blue-950/10 border border-blue-900/30 rounded-xl p-3 text-center flex flex-col justify-between h-20">
                <div className="flex justify-center text-blue-400"><Activity className="w-4 h-4" /></div>
                <span className="block text-[10px] text-[#8A8FA3] uppercase font-mono tracking-wider">PM Máx</span>
                <span className="block text-lg font-bold text-blue-400 font-mono">{derivedPM}</span>
              </div>

              <div className="bg-amber-950/10 border border-amber-900/30 rounded-xl p-3 text-center flex flex-col justify-between h-20">
                <div className="flex justify-center text-[#C8A04A]"><Shield className="w-4 h-4" /></div>
                <span className="block text-[10px] text-[#8A8FA3] uppercase font-mono tracking-wider">Defesa</span>
                <span className="block text-lg font-bold text-[#C8A04A] font-mono">{derivedDefesa}</span>
              </div>
            </div>

            {/* Atributos Resumo compact */}
            <div className="space-y-2 bg-white/5 p-3 rounded-xl border border-white/5">
              <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-semibold">Atributos Finais</span>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <span className="block text-[10px] text-[#8A8FA3] uppercase">FOR</span>
                  <span className="font-bold font-mono text-[#F5F3EE]">{finalAttrs.forca} ({modFor >= 0 ? `+${modFor}` : modFor})</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#8A8FA3] uppercase">DES</span>
                  <span className="font-bold font-mono text-[#F5F3EE]">{finalAttrs.destreza} ({modDes >= 0 ? `+${modDes}` : modDes})</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#8A8FA3] uppercase">CON</span>
                  <span className="font-bold font-mono text-[#F5F3EE]">{finalAttrs.constituicao} ({modCon >= 0 ? `+${modCon}` : modCon})</span>
                </div>
                <div className="mt-2">
                  <span className="block text-[10px] text-[#8A8FA3] uppercase">INT</span>
                  <span className="font-bold font-mono text-[#F5F3EE]">{finalAttrs.inteligencia} ({modInt >= 0 ? `+${modInt}` : modInt})</span>
                </div>
                <div className="mt-2">
                  <span className="block text-[10px] text-[#8A8FA3] uppercase">SAB</span>
                  <span className="font-bold font-mono text-[#F5F3EE]">{finalAttrs.sabedoria} ({modSab >= 0 ? `+${modSab}` : modSab})</span>
                </div>
                <div className="mt-2">
                  <span className="block text-[10px] text-[#8A8FA3] uppercase">CAR</span>
                  <span className="font-bold font-mono text-[#F5F3EE]">{finalAttrs.carisma} ({modCar >= 0 ? `+${modCar}` : modCar})</span>
                </div>
              </div>
            </div>

            {/* Equipment compact inventory list */}
            {equipamentoIds.length > 0 && (
              <div className="space-y-1.5 bg-[#0E0E12]/80 p-3 rounded-xl border border-white/5 text-xs">
                <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-semibold">Equipado no Arsenal</span>
                <div className="space-y-1">
                  {equipamentoIds.map((id) => {
                    const item = ACERVO_OFICIAL.find(i => i.id === id);
                    if (!item) return null;
                    return (
                      <div key={id} className="flex justify-between text-[#8A8FA3] py-0.5 border-b border-white/5">
                        <span className="text-[#F5F3EE] truncate max-w-[70%]">{item.name}</span>
                        <span className="text-[10px] italic">{item.subcategory}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Perícias Modificadas - Full List with detailed formulas */}
            <div className="space-y-2">
              <span className="text-[10px] text-[#8A8FA3] uppercase tracking-wider block font-semibold">Tabela de Perícias de Combate</span>
              <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1 text-xs">
                {LISTA_PERICIAS.map((p) => {
                  const isTrained = periciasTreinadas.includes(p.id) || classe.mandatorySkills.includes(p.id);
                  const attrMod = getModValue(p.attribute);
                  const halfLevel = Math.floor(level / 2);
                  const trainBonus = isTrained ? 2 : 0;
                  const finalSkillMod = halfLevel + attrMod + trainBonus;

                  return (
                    <div 
                      key={p.id} 
                      className={`flex justify-between items-center py-1.5 px-2 rounded-lg transition-all ${
                        isTrained 
                          ? 'bg-emerald-950/15 border-l-2 border-l-emerald-500 text-[#F5F3EE]' 
                          : 'hover:bg-white/5 text-[#8A8FA3]'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="font-medium font-serif">{p.name}</span>
                        <span className="text-[9px] text-[#8A8FA3]/60">
                          {p.attribute.slice(0, 3).toUpperCase()} {attrMod >= 0 ? `+${attrMod}` : attrMod} • 1/2 Nível +{halfLevel} {isTrained ? '• Treinado +2' : ''}
                        </span>
                      </div>
                      <span className={`font-mono font-bold ${isTrained ? 'text-emerald-400' : 'text-[#8A8FA3]'}`}>
                        {finalSkillMod >= 0 ? `+${finalSkillMod}` : finalSkillMod}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
