export interface Chronicle {
  id: string;
  title: string;
  subtitle?: string;
  content: string | string[];
}

export const CHRONICLES: Chronicle[] = [
  {
    id: 'carta-vigilia-cinzas',
    title: 'Carta da Vigília das Cinzas',
    subtitle: 'Escriba Valerius de Tērmina • Terceira Lua do Eclipse',
    content: [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    ],
  },
  {
    id: 'fragmento-catedral-submersa',
    title: 'Fragmento da Catedral Submersa',
    subtitle: 'Autor Desconhecido • Encontrado nas Ruínas do Leste',
    content: [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet. Duis sagittis ipsum.',
      'Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. Vestibulum lacinia arcu eget nulla. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos.',
    ],
  },
  {
    id: 'decreto-trono-ferro-velho',
    title: 'O Último Decreto do Trono Silente',
    subtitle: 'Arquivos Reais de Tērmina • Ano 412 da Era Sombria',
    content: [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur sodales ligula in libero. Sed dignissim lacinia nunc. Curabitur tortor. Pellentesque nibh. Aenean quam. In scelerisque sem at dolor.',
      'Maecenas mattis. Sed convallis tristique sem. Proin ut ligula vel nunc egestas porttitor. Morbi lectus risus, iaculis vel, suscipit quis, luctus non, massa. Fusce ac turpis quis ligula lacinia aliquet.',
    ],
  },
];
