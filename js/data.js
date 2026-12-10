// Casa Cipó — dados da apresentação conceitual.
// Cada informação traz a origem: 'oficial' (página pública da Urbinc),
// 'planta' (lido das plantas humanizadas públicas) ou 'estimado' (decisão desta demonstração).

export const FONTE_URL = 'https://www.urbinc.com.br/imovel/casa-cipo-bavaria-gramado/15';

export const PROJETO = {
  nome: 'Casa Cipó',
  local: 'Rua Nações Unidas · Bavária · Gramado/RS',
};

// Medidas desta demonstração (todas estimadas: não há cotas públicas)
export const DIM = {
  H: 2.8,          // pé-direito usado nos apartamentos (estimado)
  FLOOR: 3.1,      // piso a piso (estimado)
  UW: 11,          // largura interna de uma unidade (estimado pela planta)
  UD: 9.4,         // profundidade interna de uma unidade (estimado pela planta)
  HALL0: 11, HALL1: 14.2, // faixa do hall entre as alas (estimado)
  MX: 25.2,        // espelho das unidades 3 e 4
  HALL_H: 15,      // pé-direito do hall: legenda oficial "Hall com pé direito de 15 m"
};

export const PAVIMENTOS = [
  { id: 'garagem', nome: 'Garagem', curto: 'Garagem', y: -3.1 },
  { id: 'terreo', nome: 'Térreo · Garden', curto: 'Térreo', y: 0 },
  { id: 'p2', nome: '2º pavimento', curto: '2º', y: 3.1 },
  { id: 'p3', nome: '3º pavimento', curto: '3º', y: 6.2 },
  { id: 'p4', nome: '4º pavimento', curto: '4º', y: 9.3 },
  { id: 'cob', nome: 'Cobertura', curto: 'Cobertura', y: 12.4 },
];

// Posições 1 a 4 conforme o mini-mapa das plantas oficiais (2 3 / 1 4)
export const POS = {
  1: { sx: 1, sz: 1, px: 0 },
  2: { sx: 1, sz: -1, px: 0 },
  3: { sx: -1, sz: -1, px: 25.2 },
  4: { sx: -1, sz: 1, px: 25.2 },
};

// Variantes lidas de cada planta pública
const G = (living, dining, side, extra = {}) => ({ terrace: 'garden', living, dining, side, ...extra });
const T = (living, dining, extra = {}) => ({ terrace: 'balcony', living, dining, side: 0.5, ...extra });

export const UNIDADES = [
  { n: 101, piso: 'terreo', pos: 1, tipo: 'Garden', suites: 2, area: 119.60, v: G('a', 'rect', 1.8) },
  { n: 102, piso: 'terreo', pos: 2, tipo: 'Garden', suites: 2, area: 117.80, v: G('d', 'rect', 1.8, { round: true }) },
  { n: 103, piso: 'terreo', pos: 3, tipo: 'Garden', suites: 2, area: 130.09, v: G('b', 'rect', 3.6) },
  { n: 104, piso: 'terreo', pos: 4, tipo: 'Garden', suites: 2, area: 134.05, v: G('c', 'oval', 3.6, { round: true }) },
];
for (const [k, p] of [['p2', 2], ['p3', 3], ['p4', 4]]) {
  UNIDADES.push(
    { n: p * 100 + 1, piso: k, pos: 1, tipo: 'Tipo', suites: 2, area: 100.50, v: T('e', 'oval8', { round: true }) },
    { n: p * 100 + 2, piso: k, pos: 2, tipo: 'Tipo', suites: 2, area: 100.50, v: T('d', 'rect') },
    { n: p * 100 + 3, piso: k, pos: 3, tipo: 'Tipo', suites: 2, area: 100.50, v: T('b', 'rect') },
    { n: p * 100 + 4, piso: k, pos: 4, tipo: 'Tipo', suites: 2, area: 100.50, v: T('c', 'oval', { round: true }) },
  );
}
UNIDADES.push({ n: 501, piso: 'cob', pos: 1, tipo: 'Cobertura duplex', suites: 3, area: 169.05, v: { terrace: 'penthouse' } });

// Ambientes navegáveis (coordenadas locais da posição 1)
export const EYE = 1.6;
export const AMBIENTES = {
  padrao: {
    sala: ['Sala', [10.1, EYE, 3.1], [4.8, 1.0, 7.9]],
    cozinha: ['Cozinha', [5.3, EYE, 6.0], [9.4, 1.05, 2.4]],
    jantar: ['Jantar', [8.9, EYE, 4.6], [5.0, 1.0, 1.5]],
    suite1: ['Suíte 1', [3.65, EYE, 2.75], [1.2, 0.8, 0.7]],
    suite2: ['Suíte 2', [3.65, EYE, 6.9], [0.9, 0.8, 8.3]],
    externo: ['Terraço', [3.3, EYE, 11.2], [6.8, 1.2, 7.0]],
    lateral: ['Terraço lateral', [-1.2, EYE, 10.6], [-1.2, 1.0, 2.0]],
  },
  tipo: {
    sala: ['Sala', [10.1, EYE, 3.1], [4.8, 1.0, 7.9]],
    cozinha: ['Cozinha', [5.3, EYE, 6.0], [9.4, 1.05, 2.4]],
    jantar: ['Jantar', [8.9, EYE, 4.6], [5.0, 1.0, 1.5]],
    suite1: ['Suíte 1', [3.65, EYE, 2.75], [1.2, 0.8, 0.7]],
    suite2: ['Suíte 2', [3.65, EYE, 6.9], [0.9, 0.8, 8.3]],
    externo: ['Varanda', [1.6, EYE, 10.3], [9.5, 1.0, 10.0]],
  },
  cobertura: {
    sala: ['Living', [7.6, EYE, 5.6], [4.3, 1.0, 2.6]],
    cozinha: ['Cozinha e jantar', [5.2, EYE, 5.0], [9.5, 1.0, 1.8]],
    suite1: ['Suíte térrea', [3.5, EYE, 3.0], [0.8, 0.8, 4.6]],
    externo: ['Terraço', [10.0, EYE, 9.0], [2.5, 1.0, 7.4]],
    familia: ['Estar superior', [9.8, 3.1 + EYE, 3.9], [5.0, 3.1 + 0.9, 2.0]],
    suite2: ['Suíte superior', [7.6, 3.1 + EYE, 4.9], [4.8, 3.1 + 0.8, 6.6]],
  },
};

// Áreas comuns (coordenadas do mundo). Nomes conforme as legendas oficiais.
export const LUGARES = {
  hall: { n: 'Hall · 15 m', p: [12.9, EYE, 1.6], t: [12.5, 3.9, 9.4], tag: [12.6, 4, 9.8],
    info: 'A legenda oficial informa pé-direito de 15 m no hall; a cota mostra essa altura. Largura, escada, elevador, revestimentos e mobiliário são conceituais.' },
  fogo: { n: 'Estar Fogo de Chão', p: [7.4, EYE, 12.4], t: [3.5, 0.5, 14.4], tag: [3.5, 1.2, 14.4],
    info: 'Espaço de convivência mostrado nas imagens oficiais. Posição no jardim e mobiliário são conceituais.' },
  magnolia: { n: 'Estar da Magnólia', p: [18.2, EYE, -11.0], t: [22, 1.6, -13.2], tag: [22, 2.6, -13.2],
    info: 'Estar junto à magnólia, como na imagem oficial. Posição e mobiliário são conceituais.' },
  playground: { n: 'Playground', p: [1.6, EYE, -10.3], t: [6.4, 0.8, -13.6], tag: [5, 2.4, -13.3],
    info: 'Playground de madeira, como na imagem oficial. Equipamentos simplificados nesta demonstração.' },
  garagem: { n: 'Garagem', p: [.4, -3.1 + EYE, 2.7], t: [20, -2.4, 1.6],
    info: 'A garagem aparece nas imagens oficiais. Número de vagas, rampa e layout não foram divulgados; aqui são conceituais.' },
  rua: { n: 'Vista da rua', p: [40, -0.6, 27], t: [13, 7.5, 1],
    info: 'Esquina da Rua Nações Unidas com a Rua Gerhard Rudolf Kleine. Terreno elevado com muro de pedra, como nas imagens oficiais.' },
};

// Etiquetas dos cômodos (coordenadas locais) e o ambiente para onde cada uma leva
export const ROTULOS = {
  padrao: [['Sala', [6.2, 1.3, 7.0], 'sala'], ['Cozinha', [9.6, 1.3, 4.8], 'cozinha'], ['Jantar', [5.4, 1.3, 2.2], 'jantar'], ['Suíte 1', [2.0, 1.3, 1.6], 'suite1'], ['Suíte 2', [1.6, 1.3, 8.0], 'suite2'], ['Banhos', [1.4, 1.3, 4.8]], ['Lavabo', [10.3, 1.3, 1.3]], ['Terraço', [6.8, .8, 10.6], 'externo']],
  tipo: [['Sala', [6.2, 1.3, 7.0], 'sala'], ['Cozinha', [9.6, 1.3, 4.8], 'cozinha'], ['Jantar', [5.4, 1.3, 2.2], 'jantar'], ['Suíte 1', [2.0, 1.3, 1.6], 'suite1'], ['Suíte 2', [1.6, 1.3, 8.0], 'suite2'], ['Banhos', [1.4, 1.3, 4.8]], ['Lavabo', [10.3, 1.3, 1.3]], ['Varanda', [6.0, .9, 10.3], 'externo']],
  cobertura: [['Living', [6.0, 1.3, 4.0], 'sala'], ['Cozinha', [8.6, 1.3, 2.3], 'cozinha'], ['Suíte térrea', [1.6, 1.3, 4.2], 'suite1'], ['Terraço', [5.5, .9, 8.2], 'externo'], ['Estar superior', [6.2, 4.4, 3.0], 'familia'], ['Suíte superior', [6.0, 4.4, 6.0], 'suite2']],
};

// Painel "Sobre": o que é confirmado, interpretado e estimado
export const TRANSPARENCIA = {
  oficial: [
    'Nome Casa Cipó, Rua Nações Unidas, bairro Bavária, Gramado/RS; terreno elevado e de esquina',
    'Unidades Garden 101 a 104, tipo 201 a 404 e Cobertura 501',
    'Áreas privativas: 101 119,60 m² · 102 117,80 m² · 103 130,09 m² · 104 134,05 m² · tipo 100,50 m² · 501 169,05 m²',
    'Hall com pé-direito de 15 m (legenda da imagem oficial)',
    'Estar Fogo de Chão, Estar da Magnólia, Playground, Garagem e fachadas vivas com trepadeiras',
  ],
  interpretado: [
    'Disposição dos ambientes e mobiliário, a partir das 9 plantas humanizadas',
    'Posição de cada unidade no pavimento, pelo mini-mapa das plantas',
    'Fachada, telhado com empenas, chaminés e implantação, a partir dos renders e da implantação',
  ],
  estimado: [
    'Todas as medidas: não há plantas cotadas públicas',
    'Pé-direito dos apartamentos (2,8 m) e piso a piso (3,1 m)',
    'Layout do hall, da escada, do elevador e da garagem; número de vagas',
    'Desenho exato da fachada, do telhado e do terreno',
    'Iluminação noturna, balizadores e postes: ilustrativos, para mostrar o ambiente à noite',
    'Mobiliário e decoração dos apartamentos: conceituais',
  ],
  desconhecido: [
    'O que existe no nível da cobertura além da unidade 501 (aparece como volume neutro)',
  ],
};
