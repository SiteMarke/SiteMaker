// Цвета сайта. Основная палитра взята с логотипа, остальные руководитель может выбрать в CRM: «Ещё», «Сайт», «Как выглядит сайт».
// l и d это светлая и тёмная тема. pr кнопки и полосы, pr2 самый тёмный тон, page фон страницы, soft подложки, s1..s3 ступени, wtr река на карте.
export const PALS = {
  navy: { n: 'Тёмно-синий, как логотип',
    l: { pr: '#0D356B', pr2: '#012350', page: '#F2F6FB', soft: '#E2EAF6', line: '#D9E0EB', fldb: '#8092AD', ink: '#0A1E3A', ink2: '#4E5D73', s1: '#C8D7ED', s2: '#97B4E0', s3: '#3F6CAD', lnk: '#1E4E93', wtr: '#4371B7' },
    d: { pr: '#3763A4', pr2: '#22477D', page: '#091321', bg: '#101C2E', card: '#152338', soft: '#203149', line: '#2C3B52', fldb: '#60738F', ink: '#ECF0F7', ink2: '#A9B7CB', s1: '#21334F', s2: '#29446B', s3: '#325589', lnk: '#9CC0F5', wtr: '#5181C7' } },
  teal: { n: 'Бирюзовый, как в примере',
    l: { pr: '#01616B', pr2: '#002B31', page: '#F0F7F9', soft: '#DDEDF0', line: '#D4E3E5', fldb: '#70999F', ink: '#002328', ink2: '#416368', s1: '#C1DCE0', s2: '#88BDC6', s3: '#007A87', lnk: '#025B65', wtr: '#08808E' },
    d: { pr: '#04707C', pr2: '#00525B', page: '#00161A', bg: '#002125', card: '#00292E', soft: '#06373D', line: '#1A4147', fldb: '#4E7A81', ink: '#E9F2F4', ink2: '#9FBCC0', s1: '#12393F', s2: '#0E4D55', s3: '#02616B', lnk: '#88CBD5', wtr: '#1C909E' } },
  green: { n: 'Изумрудный',
    l: { pr: '#175A40', pr2: '#002E1D', page: '#F1F8F4', soft: '#DFEEE6', line: '#D7E3DD', fldb: '#789A89', ink: '#002517', ink2: '#486456', s1: '#C7DCD1', s2: '#94BEA9', s3: '#337C5D', lnk: '#005F41', wtr: '#368262' },
    d: { pr: '#297355', pr2: '#14543C', page: '#04170F', bg: '#062116', card: '#0A291C', soft: '#153829', line: '#234234', fldb: '#567B69', ink: '#EAF2EE', ink2: '#A4BDB0', s1: '#1D3A2D', s2: '#234D3B', s3: '#29624A', lnk: '#98CBB2', wtr: '#469170' } },
  wine: { n: 'Бордовый',
    l: { pr: '#611828', pr2: '#4A0418', page: '#FBF4F4', soft: '#F5E5E6', line: '#EADCDD', fldb: '#AA8689', ink: '#351016', ink2: '#715356', s1: '#ECCDD0', s2: '#DBA1A7', s3: '#A34C5A', lnk: '#862B3D', wtr: '#AB505F' },
    d: { pr: '#994352', pr2: '#732D39', page: '#1F0C0F', bg: '#2C1317', card: '#35191D', soft: '#462529', line: '#4F3134', fldb: '#8C666A', ink: '#F7EDEE', ink2: '#C9AEB0', s1: '#4B262B', s2: '#653139', s3: '#813C47', lnk: '#EFA7AF', wtr: '#BC5F6D' } },
  graph: { n: 'Графитовый',
    l: { pr: '#323740', pr2: '#21252E', page: '#F4F6F8', soft: '#E6EAF0', line: '#DDE0E5', fldb: '#89919F', ink: '#191E27', ink2: '#565C68', s1: '#D1D6DF', s2: '#AAB3C3', s3: '#616C80', lnk: '#465061', wtr: '#64728B' },
    d: { pr: '#596477', pr2: '#3F4858', page: '#0F131A', bg: '#171C25', card: '#1D232E', soft: '#29313D', line: '#343B47', fldb: '#6A7281', ink: '#EEF0F4', ink2: '#B0B6C0', s1: '#2D333E', s2: '#3B4454', s3: '#4B5668', lnk: '#B5BECF', wtr: '#73819A' } },
};
const vars = (o) => Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(';');
export const palCss = () => Object.entries(PALS).map(([k, p]) => { const s = k === 'navy' ? ':root' : `:root[data-pal=${k}]`; return `${s}{${vars(p.l)};--nv:${p.l.pr2}}${s}[data-theme=dark]{${vars(p.d)}}`; }).join('\n');
