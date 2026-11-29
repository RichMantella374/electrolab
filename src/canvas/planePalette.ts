export type PlaneStyle = 'phet' | 'modern';

const light = {
  background: '#ffffff', surface: '#f4f8fc', grid: '#d9e2ec', axis: '#6b8096',
  text: '#172638', chip: '#ffffff', chipBorder: '#b7c7d7',
  geometry: '#7c91a7', net: '#086657', force: '#364e78',
  dragRejected: '#a52745', fieldTotal: '#8a4107', fieldIndividual: '#9b5d16',
};

export const planePalettes = {
  phet: light,
  modern: {
    background: '#111d2c', surface: '#0a121d', grid: '#23364b', axis: '#6b85a0',
    text: '#e8f1fc', chip: '#152538', chipBorder: '#475f79',
    geometry: '#7189a4', net: '#79f3cd', force: '#b3caff',
    dragRejected: '#ff839b', fieldTotal: '#ffd078', fieldIndividual: '#e9aa66',
  },
};

export type PlanePalette = typeof light;
