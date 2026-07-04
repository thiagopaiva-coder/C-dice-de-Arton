/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User as UserType, SystemLog, UserRole 
} from '../types';
import { 
  Shield, Users, Activity, Terminal, Database, ToggleLeft, 
  Settings, CheckCircle, ShieldAlert, Sparkles, RefreshCw, BarChart 
} from 'lucide-react';
import { TEST_USERS } from '../data/db';

interface AdminPanelProps {
  currentUser: UserType;
  logs: SystemLog[];
  userList: UserType[];
  onChangeUserRole: (email: string, newRole: UserRole) => void;
  onClearLogs: () => void;
  onResetSystem: () => void;
}

export default function AdminPanel({
  currentUser, logs, userList, onChangeUserRole, onClearLogs, onResetSystem
}: AdminPanelProps) {
  
  const [activeSubTab, setActiveSubTab] = useState<'usuarios' | 'logs' | 'config'>('usuarios');

  // Simulated metrics counters
  const metrics = {
    totalUsers: userList.length + 152, // simulate production scale
    createdFichas: 842,
    activeCampaigns: 48,
    dbItems: 145,
    apiResponseTime: '14ms',
    uptime: '99.98%'
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-8" id="admin-panel-view">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
        <div>
          <span className="text-[#C8A04A] font-serif text-sm uppercase tracking-widest block font-bold">Núcleo Divino (Admin)</span>
          <h1 className="text-3xl font-serif text-[#F5F3EE] mt-0.5">Painel de Controle e Telemetria</h1>
          <p className="text-xs text-[#8A8FA3]">Gerencie privilégios celestes, audite ações e reconfigure o Códice de Arton</p>
        </div>

        {/* Global system resets */}
        <div className="flex gap-2.5">
          <button
            onClick={onResetSystem}
            className="flex items-center gap-1.5 bg-white/5 border border-white/5 hover:border-[#D32F2F]/40 px-4 py-2 rounded-xl text-xs text-[#8A8FA3] hover:text-[#D32F2F] transition-all font-sans"
            title="Restaurar dados originais"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Resetar Banco
          </button>
        </div>
      </div>

      {/* Metrics Bento Grid (Glass styled numbers) */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        
        <div className="bg-[#16161D]/40 border border-white/5 rounded-xl p-4 text-center">
          <span className="block text-[10px] text-[#8A8FA3] uppercase font-mono font-bold tracking-wider">Aventureiros</span>
          <span className="block text-2xl font-bold text-[#F5F3EE] font-mono mt-1">{metrics.totalUsers}</span>
        </div>

        <div className="bg-[#16161D]/40 border border-white/5 rounded-xl p-4 text-center">
          <span className="block text-[10px] text-[#8A8FA3] uppercase font-mono font-bold tracking-wider">Fichas Forjadas</span>
          <span className="block text-2xl font-bold text-emerald-400 font-mono mt-1">{metrics.createdFichas}</span>
        </div>

        <div className="bg-[#16161D]/40 border border-white/5 rounded-xl p-4 text-center">
          <span className="block text-[10px] text-[#8A8FA3] uppercase font-mono font-bold tracking-wider">Sagas / Mesas</span>
          <span className="block text-2xl font-bold text-purple-400 font-mono mt-1">{metrics.activeCampaigns}</span>
        </div>

        <div className="bg-[#16161D]/40 border border-white/5 rounded-xl p-4 text-center">
          <span className="block text-[10px] text-[#8A8FA3] uppercase font-mono font-bold tracking-wider">Acervo Cadastrado</span>
          <span className="block text-2xl font-bold text-amber-400 font-mono mt-1">{metrics.dbItems}</span>
        </div>

        <div className="bg-[#16161D]/40 border border-white/5 rounded-xl p-4 text-center">
          <span className="block text-[10px] text-[#8A8FA3] uppercase font-mono font-bold tracking-wider">Latência Interna</span>
          <span className="block text-2xl font-bold text-cyan-400 font-mono mt-1">{metrics.apiResponseTime}</span>
        </div>

        <div className="bg-[#16161D]/40 border border-white/5 rounded-xl p-4 text-center">
          <span className="block text-[10px] text-[#8A8FA3] uppercase font-mono font-bold tracking-wider">Disponibilidade</span>
          <span className="block text-2xl font-bold text-green-500 font-mono mt-1">{metrics.uptime}</span>
        </div>

      </div>

      {/* Sub tabs inside admin */}
      <div className="flex gap-4 border-b border-white/5 pb-2">
        <button
          onClick={() => setActiveSubTab('usuarios')}
          className={`pb-2 text-xs font-serif uppercase tracking-widest font-bold transition-all ${
            activeSubTab === 'usuarios' ? 'text-[#C8A04A] border-b-2 border-b-[#C8A04A]' : 'text-[#8A8FA3] hover:text-[#F5F3EE]'
          }`}
        >
          Controle de Clãs e Privilégios
        </button>

        <button
          onClick={() => setActiveSubTab('logs')}
          className={`pb-2 text-xs font-serif uppercase tracking-widest font-bold transition-all ${
            activeSubTab === 'logs' ? 'text-[#C8A04A] border-b-2 border-b-[#C8A04A]' : 'text-[#8A8FA3] hover:text-[#F5F3EE]'
          }`}
        >
          Registro de Auditoria Divina (Logs)
        </button>

        <button
          onClick={() => setActiveSubTab('config')}
          className={`pb-2 text-xs font-serif uppercase tracking-widest font-bold transition-all ${
            activeSubTab === 'config' ? 'text-[#C8A04A] border-b-2 border-b-[#C8A04A]' : 'text-[#8A8FA3] hover:text-[#F5F3EE]'
          }`}
        >
          Leis de Arton (Configurações)
        </button>
      </div>

      {/* Tab Workspaces */}
      <div className="bg-[#16161D]/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md">
        
        {/* Sub-Tab 1: Users & Roles List */}
        {activeSubTab === 'usuarios' && (
          <div className="space-y-4">
            <span className="text-xs text-[#8A8FA3] uppercase block">Modifique privilégios celestes para simulação imediata de atores:</span>
            
            <div className="overflow-x-auto border border-white/5 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10 text-[#C8A04A] uppercase text-[10px] tracking-wider">
                    <th className="p-3">Nome de Teste</th>
                    <th className="p-3">E-mail de Login</th>
                    <th className="p-3">Papel Atual</th>
                    <th className="p-3 text-right">Ação Celeste</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[#8A8FA3]">
                  {userList.map((user) => (
                    <tr key={user.email} className="hover:bg-white/5 transition-all">
                      <td className="p-3 font-semibold text-[#F5F3EE]">{user.name}</td>
                      <td className="p-3 font-mono text-[11px]">{user.email}</td>
                      <td className="p-3 capitalize font-serif font-semibold text-[#C8A04A]">{user.role}</td>
                      <td className="p-3 text-right">
                        <select
                          value={user.role}
                          onChange={(e) => onChangeUserRole(user.email, e.target.value as UserRole)}
                          className="bg-[#0E0E12] border border-white/10 rounded px-2 py-1 text-[11px] text-[#F5F3EE] outline-none"
                        >
                          <option value="visitante">Visitante</option>
                          <option value="jogador">Jogador</option>
                          <option value="mestre">Mestre</option>
                          <option value="curador">Curador</option>
                          <option value="admin">Administrador</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sub-Tab 2: Audit Logs Terminal */}
        {activeSubTab === 'logs' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs text-[#8A8FA3] uppercase">Acontecimentos e Segurança em tempo real:</span>
              <button 
                onClick={onClearLogs}
                className="text-[10px] text-[#D32F2F] hover:underline"
              >
                Limpar Logs
              </button>
            </div>

            {/* Simulated log terminal */}
            <div className="bg-[#0E0E12] border border-white/5 rounded-xl p-4 font-mono text-xs max-h-[300px] overflow-y-auto space-y-2 custom-scrollbar">
              {logs.map((log) => {
                const colorMap = {
                  success: 'text-emerald-400',
                  info: 'text-cyan-400',
                  warning: 'text-amber-400',
                  error: 'text-rose-500'
                }[log.type || 'info'];

                return (
                  <div key={log.id} className="leading-relaxed flex gap-2 items-start hover:bg-white/5 p-1 rounded transition-all">
                    <span className="text-[#8A8FA3]/60">[{log.timestamp}]</span>
                    <span className="text-[#C8A04A]">&lt;{log.user}&gt;</span>
                    <span className="font-semibold">{log.action}:</span>
                    <span className={colorMap}>{log.details}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Sub-Tab 3: Platform Settings */}
        {activeSubTab === 'config' && (
          <div className="space-y-6 max-w-xl">
            <h3 className="font-serif text-[#C8A04A] border-b border-white/5 pb-2 text-sm">Configurações Gerais de Arton</h3>
            
            <div className="space-y-4 text-xs">
              
              <div className="flex items-center justify-between p-3 bg-[#0E0E12]/50 border border-white/5 rounded-xl">
                <div>
                  <span className="font-semibold block text-[#F5F3EE]">Validação de Prontidão (Strict-Mode)</span>
                  <p className="text-[10px] text-[#8A8FA3]">Bloquear salvamento de fichas que tenham pré-requisitos incompletos.</p>
                </div>
                <div className="w-10 h-6 bg-[#C0392B] rounded-full flex items-center justify-end px-1 cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full shadow" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-[#0E0E12]/50 border border-white/5 rounded-xl">
                <div>
                  <span className="font-semibold block text-[#F5F3EE]">Aprovação Automática de Homebrew</span>
                  <p className="text-[10px] text-[#8A8FA3]">Tornar homebrews de Mestres visíveis publicamente de forma instantânea.</p>
                </div>
                <div className="w-10 h-6 bg-gray-800 rounded-full flex items-center justify-start px-1 cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full shadow" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-[#0E0E12]/50 border border-white/5 rounded-xl">
                <div>
                  <span className="font-semibold block text-[#F5F3EE]">Permitir Importações Externas de Clãs</span>
                  <p className="text-[10px] text-[#8A8FA3]">Habilitar upload de arquivos de fichas de fora da rede oficial do Códice.</p>
                </div>
                <div className="w-10 h-6 bg-[#C0392B] rounded-full flex items-center justify-end px-1 cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full shadow" />
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
