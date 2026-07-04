/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'visitante' | 'jogador' | 'mestre' | 'curador' | 'admin';

export interface User {
  email: string;
  role: UserRole;
  name: string;
}

export type Category = 'poderes' | 'pericias' | 'magias' | 'itens' | 'lore';

export interface AcervoItem {
  id: string;
  name: string;
  category: Category;
  subcategory?: string; // e.g. "Geral", "Combate", "Arcana", "Equipamento", "Arma", "História"
  rarity: 'comum' | 'incomum' | 'raro' | 'lendario';
  description: string;
  prerequisites?: string[];
  effects?: string[];
  tableData?: {
    headers: string[];
    rows: string[][];
  };
  source?: string; // Livro Base, Ameaças, etc.
  isHomebrew?: boolean;
  campaignId?: string; // If campaign-specific homebrew
  approved?: boolean; // For curador workflow
}

export interface Atributos {
  forca: number;
  destreza: number;
  constituicao: number;
  inteligencia: number;
  sabedoria: number;
  carisma: number;
}

export interface FichaPersonagem {
  id: string;
  userId: string; // "visitante" if guest
  name: string;
  raceId: string;
  classId: string;
  originId: string;
  level: number;
  atributos: Atributos;
  periciasTreinadas: string[]; // List of trained skill IDs
  poderesEscolhidos: string[]; // List of power IDs
  magiasEscolhidas: string[];  // List of spell IDs
  equipamentoIds: string[];    // List of item IDs
  pvCurrent?: number;
  pmCurrent?: number;
  createdAt: string;
  isFavorite?: boolean;
}

export interface Campanha {
  id: string;
  name: string;
  mestreId: string;
  description: string;
  code: string; // invite code
  jogadores: {
    email: string;
    name: string;
    fichaId?: string;
  }[];
  notes: string[];
}

export interface SystemLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  type: 'info' | 'warning' | 'success' | 'error';
}

export interface UserProfile {
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}
