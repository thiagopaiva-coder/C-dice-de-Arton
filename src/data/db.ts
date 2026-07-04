/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AcervoItem, User, UserProfile, SystemLog, Atributos, Campanha, FichaPersonagem } from '../types';

export interface Race {
  id: string;
  name: string;
  description: string;
  modifiers: {
    forca: number;
    destreza: number;
    constituicao: number;
    inteligencia: number;
    sabedoria: number;
    carisma: number;
  };
  traits: string[];
  bonusPV: number;
  bonusPM: number;
}

export interface GameClass {
  id: string;
  name: string;
  description: string;
  initialPV: number; // e.g. 20 + CON
  levelPV: number;   // e.g. 5 + CON
  initialPM: number; // e.g. 3
  levelPM: number;   // e.g. 3
  skillsPerLevel: number; // Number of optional trained skills
  mandatorySkills: string[]; // Skill IDs that are automatically trained
  selectableSkills: string[]; // Skill IDs that can be chosen
}

export interface Origin {
  id: string;
  name: string;
  description: string;
  skills: string[]; // Recommended skills
  periciaSelectable: string[]; // Options to choose from
  originPower: string; // Title of the origin power
  originPowerDesc: string;
}

export const LISTA_RACAS: Race[] = [
  {
    id: 'humano',
    name: 'Humano',
    description: 'Versáteis e adaptáveis, os humanos dominam a maior parte de Arton.',
    modifiers: { forca: 2, destreza: 2, constituicao: 2, inteligencia: 0, sabedoria: 0, carisma: 0 }, // +2 em 3 atributos à escolha (simulado como +2 em FOR, DES, CON para facilidade)
    traits: ['Versátil: Ganha +1 perícia e +1 poder geral.'],
    bonusPV: 0,
    bonusPM: 0,
  },
  {
    id: 'anao',
    name: 'Anão',
    description: 'Robustos, teimosos e leais. Vivem sob as montanhas de Doherimm.',
    modifiers: { forca: 0, destreza: -2, constituicao: 4, inteligencia: 0, sabedoria: 2, carisma: 0 },
    traits: ['Duro como Pedra: +3 PV por nível.', 'Tradição de Herdrom: +2 em testes de Fortitude.'],
    bonusPV: 3, // Per level bonus we apply
    bonusPM: 0,
  },
  {
    id: 'elfo',
    name: 'Elfo',
    description: 'Elegantes, orgulhosos e naturalmente sintonizados com as correntes de mana de Arton.',
    modifiers: { forca: 0, destreza: 2, constituicao: -2, inteligencia: 4, sabedoria: 0, carisma: 0 },
    traits: ['Herança de Lenórienn: +2 PM por nível.', 'Sentidos Aguçados: +2 em Percepção.'],
    bonusPV: 0,
    bonusPM: 2, // Per level bonus we apply
  },
  {
    id: 'qareen',
    name: 'Qareen',
    description: 'Descendentes de humanos e gênios, os Qareen são seres repletos de magia e carisma.',
    modifiers: { forca: 0, destreza: 0, constituicao: 0, inteligencia: 2, sabedoria: -2, carisma: 4 },
    traits: ['Desejos: Uma vez por dia pode conjurar uma magia com custo reduzido em -1 PM.', 'Resistência Elemental: +2 em testes de resistência contra frio ou fogo.'],
    bonusPV: 0,
    bonusPM: 1,
  },
  {
    id: 'lefou',
    name: 'Lefou',
    description: 'Humanoides tocados pela corrupção vermelha da Tormenta, carregando deformidades aberrantes.',
    modifiers: { forca: 2, destreza: 2, constituicao: 0, inteligencia: 0, sabedoria: 0, carisma: -4 },
    traits: ['Deformidade da Tormenta: Ganha +2 em duas perícias à escolha, mas sofre repulsa social.', 'Filho da Tormenta: Imunidade a efeitos da Tormenta e venenos.'],
    bonusPV: 0,
    bonusPM: 0,
  }
];

export const LISTA_CLASSES: GameClass[] = [
  {
    id: 'guerreiro',
    name: 'Guerreiro',
    description: 'Mestres de armas, armaduras e táticas de combate na linha de frente.',
    initialPV: 20,
    levelPV: 5,
    initialPM: 3,
    levelPM: 3,
    skillsPerLevel: 2,
    mandatorySkills: ['luta', 'fortitude'],
    selectableSkills: ['atletismo', 'cavalgar', 'iniciativa', 'intimidacao', 'percepcao', 'pontaria', 'adestramento']
  },
  {
    id: 'arcanista',
    name: 'Arcanista',
    description: 'Estudiosos ou canais vivos do poder arcano, capazes de moldar a realidade.',
    initialPV: 8,
    levelPV: 2,
    initialPM: 6,
    levelPM: 6,
    skillsPerLevel: 2,
    mandatorySkills: ['misticismo', 'vontade'],
    selectableSkills: ['conhecimento', 'diplomacia', 'enganacao', 'iniciativa', 'investigacao', 'nobreza', 'oficio']
  },
  {
    id: 'clerigo',
    name: 'Clérigo',
    description: 'Servos devotos dos deuses do Panteão, canalizando bênçãos espirituais e cura.',
    initialPV: 16,
    levelPV: 4,
    initialPM: 5,
    levelPM: 5,
    skillsPerLevel: 2,
    mandatorySkills: ['religiao', 'vontade'],
    selectableSkills: ['conhecimento', 'cura', 'diplomacia', 'intuicao', 'nobreza', 'oficio', 'percepcao']
  },
  {
    id: 'ladino',
    name: 'Ladino',
    description: 'Especialistas em infiltração, furtividade, armadilhas e truques sujos de combate.',
    initialPV: 12,
    levelPV: 3,
    initialPM: 4,
    levelPM: 4,
    skillsPerLevel: 4,
    mandatorySkills: ['ladinagem', 'reflexos'],
    selectableSkills: ['acrobacia', 'atletismo', 'atuacao', 'enganacao', 'furtividade', 'iniciativa', 'investigacao', 'jogatina', 'percepcao', 'pontaria', 'sobrevivencia']
  }
];

export const LISTA_ORIGENS: Origin[] = [
  {
    id: 'acolito',
    name: 'Acólito',
    description: 'Você passou sua juventude servindo em um templo dedicado a um dos deuses.',
    skills: ['religiao', 'vontade'],
    periciaSelectable: ['religiao', 'vontade', 'cura', 'conhecimento'],
    originPower: 'Membro da Igreja',
    originPowerDesc: 'Você consegue hospedagem, comida e cuidados médicos gratuitos em qualquer templo de sua divindade.'
  },
  {
    id: 'guarda',
    name: 'Guarda',
    description: 'Patrulheiro, soldado da milícia ou sentinela que protegia as muralhas de alguma vila.',
    skills: ['luta', 'percepcao'],
    periciaSelectable: ['luta', 'percepcao', 'investigacao', 'intimidacao'],
    originPower: 'Detetive',
    originPowerDesc: 'Você recebe +2 em testes de Investigação e Intuição para procurar pistas ou descobrir mentiras.'
  },
  {
    id: 'mercador',
    name: 'Mercador',
    description: 'Você viajava por Arton vendendo especiarias, armas, poções ou quinquilharias.',
    skills: ['diplomacia', 'oficio'],
    periciaSelectable: ['diplomacia', 'oficio', 'jogatina', 'enganacao'],
    originPower: 'Negociador',
    originPowerDesc: 'Ao comprar ou vender itens, você consegue 10% de desconto ou de valor adicional em mercadorias comuns.'
  },
  {
    id: 'forasteiro',
    name: 'Forasteiro',
    description: 'Vindo de terras distantes como as Montanhas Sanguinárias ou de reinos selvagens.',
    skills: ['atletismo', 'sobrevivencia'],
    periciaSelectable: ['atletismo', 'sobrevivencia', 'furtividade', 'percepcao'],
    originPower: 'Cultura Exótica',
    originPowerDesc: 'Sua forma peculiar de agir e se vestir concede +2 em testes de Intimidação e Vontade.'
  }
];

export interface SkillDefinition {
  id: string;
  name: string;
  attribute: keyof Atributos;
  description: string;
}

export const LISTA_PERICIAS: SkillDefinition[] = [
  { id: 'acrobacia', name: 'Acrobacia', attribute: 'destreza', description: 'Capacidade de dar piruetas, manter o equilíbrio e amortecer quedas.' },
  { id: 'adestramento', name: 'Adestramento', attribute: 'carisma', description: 'Treinar, acalmar ou comandar animais selvagens ou domésticos.' },
  { id: 'atletismo', name: 'Atletismo', attribute: 'forca', description: 'Correr rápido, saltar obstáculos, escaladas e natação vigorosa.' },
  { id: 'atuacao', name: 'Atuação', attribute: 'carisma', description: 'Tocar instrumentos, encenar peças teatrais, contar histórias ou discursar.' },
  { id: 'cavalgar', name: 'Cavalgar', attribute: 'destreza', description: 'Montar cavalos, grifos ou outras montarias exóticas sem cair ou em combate.' },
  { id: 'conhecimento', name: 'Conhecimento', attribute: 'inteligencia', description: 'Estudos acadêmicos, história antiga, geografia e ciências de Arton.' },
  { id: 'cura', name: 'Cura', attribute: 'sabedoria', description: 'Estancar sangramentos, tratar envenenamentos, doenças e restaurar pontos de vida.' },
  { id: 'diplomacia', name: 'Diplomacia', attribute: 'carisma', description: 'Negociação pacífica, persuasão e estabelecimento de acordos diplomáticos.' },
  { id: 'enganacao', name: 'Enganação', attribute: 'carisma', description: 'Disfarces, mentiras convincentes, trapaças e fintas rápidas em combate.' },
  { id: 'fortitude', name: 'Fortitude', attribute: 'constituicao', description: 'Resistência física contra cansaço, toxinas, venenos, doenças e dores extremas.' },
  { id: 'furtividade', name: 'Furtividade', attribute: 'destreza', description: 'Esconder-se nas sombras, andar sem fazer barulho e passar despercebido.' },
  { id: 'iniciativa', name: 'Iniciativa', attribute: 'destreza', description: 'Tempo de reação ao entrar em combate; define quem age primeiro na rodada.' },
  { id: 'intimidacao', name: 'Intimidação', attribute: 'carisma', description: 'Coagir ou assustar oponentes através de ameaças ou presença física avassaladora.' },
  { id: 'intuicao', name: 'Intuição', attribute: 'sabedoria', description: 'Perceber segundas intenções, sentir perigo iminente ou decifrar a verdade.' },
  { id: 'investigacao', name: 'Investigação', attribute: 'inteligencia', description: 'Buscar pistas ocultas, decifrar enigmas e encontrar passagens secretas.' },
  { id: 'jogatina', name: 'Jogatina', attribute: 'carisma', description: 'Jogar cartas, dados e outros jogos de azar para ganhar moedas ou reputação.' },
  { id: 'ladinagem', name: 'Ladinagem', attribute: 'destreza', description: 'Bater carteiras, abrir fechaduras com gazuas, sabotar e desarmar armadilhas.' },
  { id: 'luta', name: 'Luta', attribute: 'forca', description: 'Combate corpo a corpo usando espadas, machados, socos ou garras.' },
  { id: 'misticismo', name: 'Misticismo', attribute: 'inteligencia', description: 'Identificar itens mágicos, runas arcanas, portais planares e efeitos mágicos.' },
  { id: 'nobreza', name: 'Nobreza', attribute: 'inteligencia', description: 'Conhecimento sobre linhagens, heráldica, protocolo da corte e conexões influentes.' },
  { id: 'oficio', name: 'Ofício', attribute: 'inteligencia', description: 'Fabricação de armas, armaduras, alquimia, ferraria ou engenharia prática.' },
  { id: 'percepcao', name: 'Percepção', attribute: 'sabedoria', description: 'Usar visão, audição e olfato para notar emboscadas ou detalhes discretos.' },
  { id: 'pontaria', name: 'Pontaria', attribute: 'destreza', description: 'Ataques à distância usando arcos, bestas, adagas arremessadas ou armas de fogo.' },
  { id: 'religiao', name: 'Religião', attribute: 'sabedoria', description: 'História do Panteão, ritos eclesiásticos, conhecimento divino e identificar mortos-vivos.' },
  { id: 'reflexos', name: 'Reflexos', attribute: 'destreza', description: 'Desviar-se rapidamente de bolas de fogo, desabamentos e armadilhas sorrateiras.' },
  { id: 'sobrevivencia', name: 'Sobrevivência', attribute: 'sabedoria', description: 'Rastrear presas, caçar, encontrar água potável e guiar-se pelas matas selvagens.' },
  { id: 'vontade', name: 'Vontade', attribute: 'sabedoria', description: 'Força mental contra encantamentos, medo, controle mental e ilusões mágicas.' }
];

export const ACERVO_OFICIAL: AcervoItem[] = [
  // PODERES
  {
    id: 'estilo-duas-armas',
    name: 'Estilo de Duas Armas',
    category: 'poderes',
    subcategory: 'Combate',
    rarity: 'incomum',
    description: 'Se você estiver empunhando duas armas que possam ser usadas com uma mão (ou armas de uma mão e uma leve), pode atacar com ambas na mesma rodada.',
    prerequisites: ['DES 15', 'Treinado em Luta'],
    effects: ['Permite atacar com duas armas na mesma rodada, aplicando uma penalidade de -2 em ambos os testes de ataque.'],
    source: 'Livro Base T20'
  },
  {
    id: 'ataque-poderoso',
    name: 'Ataque Poderoso',
    category: 'poderes',
    subcategory: 'Combate',
    rarity: 'comum',
    description: 'Você concentra toda a sua energia física em um único golpe devastador.',
    prerequisites: ['FOR 13'],
    effects: ['Concede -2 no teste de ataque físico e +5 no dano (ou +10 para armas de duas mãos).'],
    source: 'Livro Base T20'
  },
  {
    id: 'vitalidade',
    name: 'Vitalidade',
    category: 'poderes',
    subcategory: 'Geral',
    rarity: 'comum',
    description: 'Você possui uma constituição física impressionante que o mantém de pé em batalhas brutais.',
    prerequisites: ['CON 13'],
    effects: ['Você recebe +1 PV por nível de personagem retroativamente.'],
    source: 'Livro Base T20'
  },
  {
    id: 'esquiva',
    name: 'Esquiva',
    category: 'poderes',
    subcategory: 'Combate',
    rarity: 'comum',
    description: 'Você consegue prever a trajetória de golpes inimigos e se esquivar habilmente.',
    prerequisites: ['DES 13'],
    effects: ['Concede +2 de Defesa passivamente e +2 em testes de Reflexos.'],
    source: 'Livro Base T20'
  },
  {
    id: 'foco-arma',
    name: 'Foco em Arma',
    category: 'poderes',
    subcategory: 'Combate',
    rarity: 'comum',
    description: 'Você treinou exaustivamente com um tipo de arma específico, tornando seus golpes cirúrgicos.',
    prerequisites: ['Treinado em Luta ou Pontaria'],
    effects: ['Concede +1 de bônus em testes de ataque com a arma escolhida (ex: Espada Longa).'],
    source: 'Livro Base T20'
  },
  {
    id: 'mente-arcana',
    name: 'Mente Arcana',
    category: 'poderes',
    subcategory: 'Destino',
    rarity: 'comum',
    description: 'Sua mente possui uma disciplina incrível para concentrar e regenerar energias mágicas.',
    prerequisites: ['INT 13', 'Treinado em Misticismo'],
    effects: ['Você recebe +1 PM por nível retroativamente.'],
    source: 'Livro Base T20'
  },
  {
    id: 'conhecimento-magico',
    name: 'Conhecimento Mágico',
    category: 'poderes',
    subcategory: 'Magia',
    rarity: 'incomum',
    description: 'Você encontrou novos grimórios ou segredos divinos que expandiram sua lista de magias.',
    prerequisites: ['Habilidade de conjurar magias de 1º círculo'],
    effects: ['Aprende duas magias de qualquer círculo que você possa conjurar.'],
    source: 'Livro Base T20'
  },

  // MAGIAS
  {
    id: 'seta-infalivel',
    name: 'Seta Infalível de Talude',
    category: 'magias',
    subcategory: 'Arcana (Evocação)',
    rarity: 'comum',
    description: 'Seta de energia mística pura irrompe de seus dedos e persegue o inimigo sem possibilidade de erro.',
    prerequisites: ['1º Círculo', 'Gasto: 1 PM'],
    effects: ['Dispara duas setas que causam 1d4+1 de dano de essência cada. Elas nunca erram o alvo.', 'Aprimoramento (+2 PM): Dispara mais duas setas.'],
    source: 'Livro Base T20'
  },
  {
    id: 'curar-ferimentos',
    name: 'Curar Ferimentos',
    category: 'magias',
    subcategory: 'Divina (Necromancia)',
    rarity: 'comum',
    description: 'Você canaliza a energia positiva dos deuses para fechar cortes, soldar ossos e restaurar o vigor de um aliado.',
    prerequisites: ['1º Círculo', 'Gasto: 1 PM'],
    effects: ['Cura 2d8+SAB de pontos de vida em toque físico.', 'Aprimoramento (+1 PM): Aumenta a cura em +1d8.', 'Aprimoramento (+2 PM): Cura todos os aliados em alcance curto.'],
    source: 'Livro Base T20'
  },
  {
    id: 'armadura-arcana',
    name: 'Armadura Arcana',
    category: 'magias',
    subcategory: 'Arcana (Abjuração)',
    rarity: 'comum',
    description: 'Um escudo invisível de força mágica envolve o conjurador, repelindo flechas, espadas e garras.',
    prerequisites: ['1º Círculo', 'Gasto: 1 PM'],
    effects: ['Concede +4 na Defesa pela duração da cena.', 'Aprimoramento (+2 PM): Pode ser conjurada como reação, concedendo +6 de Defesa contra um ataque específico.'],
    source: 'Livro Base T20'
  },
  {
    id: 'bola-de-fogo',
    name: 'Bola de Fogo',
    category: 'magias',
    subcategory: 'Arcana (Evocação)',
    rarity: 'raro',
    description: 'Uma minúscula esfera de fogo voa até o ponto designado e explode em um estrondo ensurdecedor de chamas devastadoras.',
    prerequisites: ['2º Círculo', 'Nível 5 de Arcanista', 'Gasto: 3 PM'],
    effects: ['Causa 6d6 de dano de fogo em área de círculo de 6m de raio. Reflexos reduz o dano à metade.'],
    source: 'Livro Base T20'
  },
  {
    id: 'bencao',
    name: 'Bênção',
    category: 'magias',
    subcategory: 'Divina (Encantamento)',
    rarity: 'comum',
    description: 'O sopro divino enche o peito dos aliados com coragem indômita e precisão sagrada.',
    prerequisites: ['1º Círculo', 'Gasto: 1 PM'],
    effects: ['Aliados recebem +1 em testes de ataque e testes de resistência contra medo pelo resto da cena.'],
    source: 'Livro Base T20'
  },

  // ITENS
  {
    id: 'espada-longa',
    name: 'Espada Longa',
    category: 'itens',
    subcategory: 'Arma de Uma Mão',
    rarity: 'comum',
    description: 'A clássica lâmina de aço forjada para cortes e estocadas equilibradas.',
    effects: ['Dano: 1d8 de corte', 'Crítico: 19/x2', 'Peso: 1.5 kg'],
    source: 'Livro Base T20'
  },
  {
    id: 'arco-longo',
    name: 'Arco Longo',
    category: 'itens',
    subcategory: 'Arma de Duas Mãos',
    rarity: 'incomum',
    description: 'Um arco alto de madeira nobre, exigindo força para esticar sua corda e perfurar armaduras à distância.',
    effects: ['Dano: 1d8 de perfuração', 'Crítico: x3', 'Alcance: Médio', 'Peso: 1 kg'],
    source: 'Livro Base T20'
  },
  {
    id: 'cota-malha',
    name: 'Cota de Malha',
    category: 'itens',
    subcategory: 'Armadura Pesada',
    rarity: 'incomum',
    description: 'Anéis de ferro interligados cobrindo o peito, ombros e pernas, oferecendo excelente proteção sólida.',
    effects: ['Defesa: +5', 'Penalidade de Armadura: -2', 'Peso: 15 kg'],
    source: 'Livro Base T20'
  },
  {
    id: 'escudo-pesado',
    name: 'Escudo Pesado',
    category: 'itens',
    subcategory: 'Escudo',
    rarity: 'comum',
    description: 'Uma prancha espessa de madeira reforçada com tiras de ferro, empunhada para conter golpes de marretas e espadas largas.',
    effects: ['Defesa: +2', 'Penalidade de Armadura: -1', 'Peso: 6 kg'],
    source: 'Livro Base T20'
  },
  {
    id: 'pocao-mana',
    name: 'Poção de Mana Alquímica',
    category: 'itens',
    subcategory: 'Consumível',
    rarity: 'incomum',
    description: 'Um frasco contendo um líquido azul brilhante e efervescente que restaura o foco mental.',
    effects: ['Recupera instantaneamente 1d4 + 2 PM ao ser ingerida como uma ação de movimento.'],
    source: 'Livro Base T20'
  },
  {
    id: 'rubi-da-tormenta',
    name: 'Rubi da Tormenta',
    category: 'itens',
    subcategory: 'Artefato Místico',
    rarity: 'lendario',
    description: 'Uma joia vermelha que vibra com o pulsar terrível da Tormenta, corrompendo a alma daquele que o carrega, mas conferindo poder além da imaginação.',
    effects: ['Concede +2 de Inteligência e Carisma.', 'Permite conjurar qualquer magia arcana ignorando o custo de PM uma vez por dia.', 'Efeito colateral: O portador perde permanentemente 1 ponto de Constituição enquanto mantiver sintonia.'],
    source: 'Crônicas de Arton'
  },

  // LORE
  {
    id: 'lore-tormenta',
    name: 'A Tormenta (A Área de Corrupção)',
    category: 'lore',
    subcategory: 'História / Ameaça',
    rarity: 'lendario',
    description: 'A tempestade de sangue vermelho-rubi e insetos aberrantes que ameaça consumir toda a existência de Arton.',
    effects: [
      'A Tormenta é uma mente-colmeia invasora de outra realidade (os Lefou e os demônios da tormenta chamados Wernek ou Arakh).',
      'As áreas de tormenta corrompem a fauna, flora e o próprio ar, transformando a paisagem em estruturas de matéria vermelha alienígena.',
      'Apenas os campeões mais determinados do Panteão ou heróis com armas de matéria vermelha conseguem adentrar os corações da tormenta (áreas de nível elevado) e sobreviver para contar.'
    ],
    source: 'Livro do Mestre / Lore Oficial'
  },
  {
    id: 'lore-valkaria',
    name: 'Valkaria, Deusa da Ambição',
    category: 'lore',
    subcategory: 'Deuses do Panteão',
    rarity: 'raro',
    description: 'A deusa padroeira da humanidade, que estimula o progresso, a aventura, a ambição e a superação de limites.',
    effects: [
      'Representa a essência dos heróis artonianos, sempre buscando ir além do horizonte.',
      'Ficou aprisionada em forma de estátua de pedra gigante na cidade de Valkaria (capital de Deheon) até ser libertada pelos Libertadores na trilogia de livros.',
      'Seus devotos recebem bônus em testes de iniciativa e versatilidade em combate.'
    ],
    source: 'Panteão de Arton'
  },
  {
    id: 'lore-reinado',
    name: 'O Reinado de Arton',
    category: 'lore',
    subcategory: 'Geografia',
    rarity: 'incomum',
    description: 'A coligação política de reinos civilizados em Arton sob o comando do imperador de Deheon.',
    effects: [
      'Composto por reinos célebres como Deheon (o reino central), Yuden (o reino da força militar), Ahimbar, Bielefeld (cavalaria sagrada), e as repúblicas de Zakharov.',
      'Constantemente sob tensão devido à ascensão de Pursh (a Aliança Negra de goblinoides) e às intrigas internas dos nobres.'
    ],
    source: 'Geografia do Mundo'
  }
];

export const TEST_USERS: User[] = [
  { email: 'jogador@codice.com', name: 'Alhandra, a Combatente', role: 'jogador' },
  { email: 'mestre@codice.com', name: 'Mestre Arsenal', role: 'mestre' },
  { email: 'curador@codice.com', name: 'Tenebra, a Curadora', role: 'curador' },
  { email: 'admin@codice.com', name: 'Nimb, o Administrador', role: 'admin' },
];

export const INITIAL_LOGS: SystemLog[] = [
  { id: '1', timestamp: '04/07/2026 10:12:05', user: 'admin@codice.com', action: 'Início do Sistema', details: 'Códice de Arton v2.0 inicializado com sucesso', type: 'success' },
  { id: '2', timestamp: '04/07/2026 10:15:30', user: 'curador@codice.com', action: 'Atualização do Acervo', details: 'Adicionado item lendário "Rubi da Tormenta" ao acervo oficial', type: 'info' },
  { id: '3', timestamp: '04/07/2026 10:20:11', user: 'mestre@codice.com', action: 'Nova Campanha', details: 'Criada a campanha "O Fim de Khalmyr"', type: 'success' },
  { id: '4', timestamp: '04/07/2026 10:25:00', user: 'jogador@codice.com', action: 'Criação de Ficha', details: 'Jogador salvou ficha "Alhandra - Guerreira Nível 3"', type: 'info' }
];

export const INITIAL_CAMPANHAS: Campanha[] = [
  {
    id: 'campanha-1',
    name: 'As Lágrimas de Wynna',
    mestreId: 'mestre@codice.com',
    description: 'Campanha épica de investigação arcana. Os deuses parecem estar perdendo mana, e um culto secreto em Valkaria planeja roubar a essência da Deusa da Magia.',
    code: 'WYNNA-77',
    jogadores: [
      { email: 'jogador@codice.com', name: 'Alhandra, a Combatente', fichaId: 'ficha-demo-1' }
    ],
    notes: [
      'Sessão 1: Os aventureiros encontraram o símbolo do culto (uma gota azul envolta em chamas carmesim).',
      'Sessão 2: Visita à biblioteca municipal de Deheon, menções de Wynna aprisionada.'
    ]
  }
];

export const INITIAL_FICHAS: FichaPersonagem[] = [
  {
    id: 'ficha-demo-1',
    userId: 'jogador@codice.com',
    name: 'Alhandra',
    raceId: 'humano',
    classId: 'guerreiro',
    originId: 'guarda',
    level: 3,
    atributos: { forca: 16, destreza: 14, constituicao: 15, inteligencia: 10, sabedoria: 12, carisma: 10 },
    periciasTreinadas: ['luta', 'fortitude', 'percepcao', 'atletismo', 'iniciativa'],
    poderesEscolhidos: ['ataque-poderoso', 'esquiva'],
    magiasEscolhidas: [],
    equipamentoIds: ['espada-longa', 'cota-malha', 'escudo-pesado'],
    createdAt: '2026-07-04T10:00:00.000Z',
    isFavorite: true
  }
];
