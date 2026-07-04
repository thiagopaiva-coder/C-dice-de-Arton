/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Sparkles, Key, User, ArrowRight, BookOpen, UserCheck, Check } from 'lucide-react';
import { TEST_USERS } from '../data/db';
import { User as UserType } from '../types';

interface LoginFormProps {
  onLoginSuccess: (user: UserType) => void;
  onCancel: () => void;
}

export default function LoginForm({ onLoginSuccess, onCancel }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Preencha todos os campos!');
      return;
    }

    if (password !== '123456') {
      setErrorMsg('Senha incorreta! Use a senha padrão: 123456');
      return;
    }

    // Lookup test user
    const foundUser = TEST_USERS.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (foundUser) {
      onLoginSuccess(foundUser);
    } else {
      // Fallback register / guest login
      const nameFromEmail = email.split('@')[0];
      const fallbackUser: UserType = {
        email: email.trim(),
        name: nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1),
        role: 'jogador' // default new register
      };
      onLoginSuccess(fallbackUser);
    }
  };

  // Preset login shortcuts
  const handleShortcutLogin = (role: 'jogador' | 'mestre' | 'curador' | 'admin') => {
    const userMap = {
      jogador: 'jogador@codice.com',
      mestre: 'mestre@codice.com',
      curador: 'curador@codice.com',
      admin: 'admin@codice.com'
    };
    const selectedEmail = userMap[role];
    setEmail(selectedEmail);
    setPassword('123456');
    setErrorMsg('');

    // Instant login
    const foundUser = TEST_USERS.find(u => u.email === selectedEmail);
    if (foundUser) {
      setTimeout(() => {
        onLoginSuccess(foundUser);
      }, 300);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center px-4" id="login-modal-overlay">
      
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[#0E0E12]/80 backdrop-blur-md cursor-pointer" 
        onClick={onCancel}
        id="login-backdrop"
      />

      {/* Glass card container */}
      <div 
        className="w-full max-w-md bg-gradient-to-b from-[#16161D]/90 to-[#0E0E12]/95 border border-[#C8A04A]/30 rounded-2xl shadow-2xl shadow-red-950/20 p-8 relative z-10 space-y-6 backdrop-blur-xl"
        id="login-card"
      >
        <div className="text-center space-y-1">
          <span className="text-[#C8A04A] font-serif text-xs uppercase tracking-widest block font-bold">Portal Místico</span>
          <h2 className="text-2xl font-serif text-[#F5F3EE]">Acessar o Códice</h2>
          <p className="text-xs text-[#8A8FA3]">Explore caminhos além das Montanhas Sanguinárias</p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 text-center font-sans font-medium">
            {errorMsg}
          </div>
        )}

        {/* Traditional Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs text-[#8A8FA3] uppercase tracking-wider">E-mail de Acesso</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8FA3]">
                <User className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                className="w-full bg-[#0E0E12]/80 border border-white/5 focus:border-[#C8A04A] rounded-xl pl-11 pr-4 py-2.5 text-xs text-[#F5F3EE] outline-none transition-all"
                placeholder="Ex: jogador@codice.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                id="login-email-input"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-xs text-[#8A8FA3] uppercase tracking-wider">Senha do Portal</label>
              <span className="text-[10px] text-[#C8A04A] font-mono italic">Padrão: 123456</span>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8FA3]">
                <Key className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                className="w-full bg-[#0E0E12]/80 border border-white/5 focus:border-[#C8A04A] rounded-xl pl-11 pr-4 py-2.5 text-xs text-[#F5F3EE] outline-none transition-all"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                id="login-password-input"
              />
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-2.5 border border-white/5 hover:border-white/10 rounded-xl text-xs text-[#8A8FA3] hover:text-[#F5F3EE] transition-all font-sans"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-[#C0392B] hover:bg-[#D32F2F] text-[#F5F3EE] rounded-xl text-xs font-semibold font-sans transition-all shadow-md shadow-red-950/20 flex items-center justify-center gap-1.5"
              id="login-submit-btn"
            >
              Entrar <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Card de atalhos de login */}
        <div className="pt-4 border-t border-white/5 space-y-3" id="shortcut-login-card">
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-[#C8A04A] uppercase tracking-wider font-semibold">Atalhos Rápidos de Teste</span>
            <span className="text-[9px] text-[#8A8FA3]/60 font-mono">(Clique para logar na hora)</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleShortcutLogin('jogador')}
              className="flex items-center justify-between p-2.5 bg-[#16161D]/60 hover:bg-[#16161D] border border-white/5 hover:border-[#C8A04A]/30 rounded-xl text-left text-[11px] text-[#8A8FA3] hover:text-[#F5F3EE] transition-all group"
            >
              <div className="truncate pr-1">
                <span className="font-serif block font-semibold text-[#F5F3EE]">Jogador</span>
                <span className="text-[9px] text-[#8A8FA3]/60 group-hover:text-[#8A8FA3]">jogador@codice.com</span>
              </div>
              <UserCheck className="w-4 h-4 text-emerald-500/50 group-hover:text-emerald-500 flex-shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleShortcutLogin('mestre')}
              className="flex items-center justify-between p-2.5 bg-[#16161D]/60 hover:bg-[#16161D] border border-white/5 hover:border-[#C8A04A]/30 rounded-xl text-left text-[11px] text-[#8A8FA3] hover:text-[#F5F3EE] transition-all group"
            >
              <div className="truncate pr-1">
                <span className="font-serif block font-semibold text-[#F5F3EE]">Mestre</span>
                <span className="text-[9px] text-[#8A8FA3]/60 group-hover:text-[#8A8FA3]">mestre@codice.com</span>
              </div>
              <BookOpen className="w-4 h-4 text-purple-500/50 group-hover:text-purple-400 flex-shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleShortcutLogin('curador')}
              className="flex items-center justify-between p-2.5 bg-[#16161D]/60 hover:bg-[#16161D] border border-white/5 hover:border-[#C8A04A]/30 rounded-xl text-left text-[11px] text-[#8A8FA3] hover:text-[#F5F3EE] transition-all group"
            >
              <div className="truncate pr-1">
                <span className="font-serif block font-semibold text-[#F5F3EE]">Curador</span>
                <span className="text-[9px] text-[#8A8FA3]/60 group-hover:text-[#8A8FA3]">curador@codice.com</span>
              </div>
              <Sparkles className="w-4 h-4 text-amber-500/50 group-hover:text-amber-500 flex-shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleShortcutLogin('admin')}
              className="flex items-center justify-between p-2.5 bg-[#16161D]/60 hover:bg-[#16161D] border border-white/5 hover:border-[#C8A04A]/30 rounded-xl text-left text-[11px] text-[#8A8FA3] hover:text-[#F5F3EE] transition-all group"
            >
              <div className="truncate pr-1">
                <span className="font-serif block font-semibold text-[#F5F3EE]">Admin</span>
                <span className="text-[9px] text-[#8A8FA3]/60 group-hover:text-[#8A8FA3]">admin@codice.com</span>
              </div>
              <Shield className="w-4 h-4 text-rose-500/50 group-hover:text-rose-500 flex-shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
