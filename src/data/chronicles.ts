export interface Chronicle {
  id: string;
  title: string;
  subtitle?: string;
  content: string | string[];
}

export const CHRONICLES: Chronicle[] = [
  {
    id: 'registro-inspecao-codice-vance',
    title: 'REGISTRO DE INSPEÇÃO - O CÓDICE DE VANCE',
    subtitle:
      'Data: 14º dia do Mês da Fome, Gravidia. Ano 2417 d.Q. • Autor: Lorde Kaelen Vance, Primeiro Geômetra da Inquisição • Assunto: A Falha Estrutural e a Insignificância do Aço.',
    content: [
      'Eu fui o tolo que segurou o compasso e a régua. Quando a Senhora Eleanor e o Cardeal encomendaram a expansão das masmorras, me disseram que a matemática trancaria os pesadelos. Que as câmaras de tortura, o sangue e a penitência do povo seriam a argamassa do Selo. Eles mentiram, para si mesmos e para nós.',
      'Nós cavamos e construímos prisões de pedra. Mas hoje, ao medir o Quadrante Sul do Terceiro Estrato, a realidade começou a entortar. As masmorras estão cavando a si mesmas.',
      "A geometria deste lugar apodreceu. Corredores de pedra estão se retorcendo como intestinos de uma fera que dorme. Câmaras que nenhum humano desenhou surgiram durante a noite, transpirando lodo e expelindo aberrações que desafiam qualquer anatomia. O abismo está vivo, e nós somos os parasitas tentando trancar a garganta do hospedeiro por dentro. O Rei já não é um monarca; é um estômago humano forçado a digerir o indigerível, sustentado por um pacto falido com a Fome Cega, Xy'lath.",
      'Lady Vesperin acredita que pode atrasar o relógio sugando o sofrimento dos fracos, esticando nossa queda patética. Mas Balthazar Ignis sabia da verdade. Ele via o sadismo da Inquisição pelo que realmente era: desespero.',
      'Ignis não aceitava que inocentes fossem esfolados apenas para comprar mais um dia de luz pálida. Quando a pressão do abismo transbordou e a primeira grande onda de quimeras da Mãe ameaçou engolir o Segundo Estrato, a Inquisição recuou, covarde. Mas Ignis não. A lenda é real. Eu vi o que restou. Ele desceu sozinho, uma tempestade de fogo e fúria, e reduziu a escória abissal a cinzas. As marcas de sua passagem ainda queimam nas pedras fundidas — cicatrizes de magma que o próprio lodo teme tocar. Balthazar provou que a Mãe sangra, mas até o fogo dele foi engolido pelo tempo.',
      'O desespero me tomou hoje quando o chão sob meus pés latejou como um coração doentio. E, no entanto, o horror mais profundo não veio das paredes de carne de pedra, mas daqueles que caminhavam ao meu lado.',
      'Axyl estava furioso. Ouvi seus gritos ecoando nas escadarias, condenando a heresia de Eleanor. Ele percebeu, tarde demais, que a Inquisição não caça bruxas; eles colhem o pânico para alimentar a própria sobrevivência fútil. A gravidade de Axyl é imensa, mas não o suficiente para esmagar a mentira que sustenta esta cidade.',
      'Mas nada me perturbou mais do que o menino Aylen.',
      'Os Olhos da Ordem haviam me acompanhado nas sombras durante a inspeção. Enquanto eu caía de joelhos, hiperventilando ao ver a arquitetura impossível vomitar lacraias colossais, Aylen não esboçou reação. Aquele jovem de cabelos brancos apenas olhou para o apocalipse iminente, para as garras da Mãe das Masmorras tentando nos puxar para a loucura, com um leve e calmo sorriso no canto da boca. Como se achasse tudo aquilo terrivelmente entediante.',
      'Isso me gelou o sangue. O que seria capaz de amedrontar alguém que ri no ventre da Mãe das Masmorras?',
      'Eu descobri hoje.',
      'Horas depois da inspeção, eu o vi em um corredor isolado. O sorriso estava morto. O menino intocável estava encolhido contra a parede de pedra, tremendo de um pavor tão absoluto que sua respiração parecia quebrar. Ele não olhava para as abominações do lodo. Ele olhava para a própria mão direita.',
      'Entre os dedos pálidos, trêmulos, ele segurava uma simples pena negra.',
      'Apenas uma pena. Daquelas que usamos para escrever.',
      'Ele a segurava como se fosse o gatilho do fim dos tempos. Nunca perguntei o que ela significava. Algumas respostas têm dentes afiados demais.',
      'Se alguém ler isto, saiba que nós não caímos por acaso. O abismo sempre esteve nos esperando.',
      '(Assinatura manchada de lodo e cinzas: K. Vance)',
    ],
  },
  {
    id: 'codice-dos-subsolos-lamuria-fome-cega',
    title: 'CÓDICE DOS SUBSOLOS: REGISTROS DE LAMÚRIA E DA FOME CEGA',
    subtitle:
      'Autor: Astor, Fragmento da Entidade • Destinatários: Os Jurados da Marca • Referência: 2417 d.Q.',
    content: [
      'Não escrevo estas linhas para acadêmicos de torre nem para clérigos que nunca pisaram abaixo da terra. Escrevo com a mão ainda suja de ferrugem, lodo e sangue, registrando o que traduzi das inscrições abissais sob Lamúria e o que confrontei nos manuscritos de Lorde Kaelen Vance, datados de 2417 d.Q. Deixo estas páginas registradas para nós, os Jurados da Marca — e para qualquer outro desgraçado que ouse descer às entranhas de Términa — para que jamais entremos no escuro sem saber o que respira lá embaixo.',
      'I. Malthus Vane — O Profanador do Braço Enterrado',
      'Eu acreditava que todo milagre nascia da fé, da prece ou da lâmina justa. Estava errado. Malthus Vane é a prova viva de que a blasfêmia responde tão alto quanto os céus quando o preço é pago em carne. Seus prodígios são construídos sobre a profanação pura e sustentados por um pacto de sangue selado diretamente com Xy’lath.',
      'O custo de sua devoção não é metáfora: Malthus arrancou o próprio braço em ritual, condenando o membro mutilado a cavar perpetuamente nas profundezas abissais. É dessa ferida que não fecha e dessa escavação que nunca cessa que ele arranca seus milagres profanos — regidos por dogmas rígidos e implacáveis. Onde Malthus Vane deixa sua marca, a fé não redime; ela apodrece, cobra dívidas e abre sepulturas.',
      'II. Xy’lath — A Mãe das Masmorras e a Fome Cega',
      'Nas paredes de pedra viva lá embaixo, um nome se repete gravado em língua abissal: Xy’lath. Não se trata de um deus de guerra nem de um tirano sentado em um trono de ossos. Xy’lath é uma entidade ligada aos túmulos, aos sepultamentos e à fome sepulcral — conhecida nos registros antigos como a Fome Cega e, acima de tudo, como a própria Mãe das Masmorras.',
      'Aquele labirinto sob Lamúria não foi escavado para abrigar um monstro; a masmorra inteira é o corpo de Xy’lath. Como Kaelen Vance já temia e como nós mesmos sentimos na pele, cada corredor é carne e pedra corrompidas em um organismo único, vivo e consciente, alimentado por pactos quebrados, sofrimento e podridão ritualística. Portas que exigem a confissão de nossos segredos mais podres para ceder passagem, salões que respiram e aberrações que vigiam o caminho são apenas órgãos da mesma criatura. A Mãe das Masmorras não quer apenas cadáveres; ela quer digerir juramentos e incorporar o que resta de nós à sua própria arquitetura.',
      'III. As Fadas de Términa — As Pragas Luminiscentes',
      'Se algum bardo cantar sobre fadas como espíritos da floresta ou mensageiras de luz, corte-lhe a língua antes que ele mate alguém com essa mentira.',
      'As fadas de Términa são parasitas enganosos e luminescentes, criaturas de rostos humanos distorcidos que flutuam na escuridão como iscas para os desesperados. Sua claridade não mostra a saída; ela guia para o abismo. São pragas mentais que se infiltram pelos ouvidos e corroem a sanidade de quem comete a estupidez de escutá-las, engordando com a loucura que brota daquelas profundezas. Diante delas, só existe uma conduta: não responda às suas vozes, não encare seu brilho e esmague cada uma antes que o veneno de sua fala contamine a mente de quem luta ao seu lado.',
      '---',
      'IV. A Queda e o Aço de Balan',
      "Marcamos o tempo entre Antes da Queda (a.Q.) e Depois da Queda (d.Q.), mas poucos em 2417 d.Q. têm estômago para encarar o que essa divisão significa. O cataclismo d'A Queda não apenas destruiu reinos — ele rebaixou a humanidade. A nossa raça se tornou fraca, uma sombra do que caminhava sobre esta terra antes do colapso.",
      "Carrego a prova disso nas mãos. Balan é uma lâmina de duas mãos onde habita a alma de um rei da era a.Q. — um soberano que jamais amou uma única alma viva e ceifou mais de mil homens em vida. Quando se libertou brevemente do aço na saída de Lamúria, bastou um instante para que exigisse dez segundos para massacrar todos os Jurados da Marca e forçasse até Verik, Punho de Deus Pai, a se lançar ao chão para escapar de seu golpe antes de selá-lo outra vez com um milagre. O desprezo de Balan por nós, nascidos depois d'A Queda, é amargo, mas necessário. A rocha imensa que Verik derrubou diante de nós — pesada ao ponto de abrir uma cratera na terra — é o lembrete que carrego nos ombros rumo a Nova Sombranhelha: enquanto este aço e este braço não forem capazes de partir o que parece inquebrável, ainda seremos fracos demais para o mundo que se aproxima.",
      '---',
      'Que estas palavras fiquem gravadas quando a carne falhar ou o esquecimento vier.',
      'Astor, Fragmento da Entidade',
    ],
  },
  {
    id: 'relato-penas-negras-campos-ermos',
    title: 'RELATO DE ESTRADA — AS PENAS NEGRAS DOS CAMPOS ERMOS',
    subtitle:
      'Registro de Vigia • Rota dos Campos Ermos, 2417 d.Q. • Assunto: Ocorrências noturnas em acampamentos de viajantes.',
    content: [
      'Quem atravessa os Campos Ermos aprende depressa a desconfiar do silêncio. O vento ali costuma carregar poeira fina, cheiro de capim seco e o rangido distante de ossos antigos sob a terra rasa. Mas há noites em que até o vento recua — e são justamente essas as noites em que as penas aparecem.',
      'No começo, tratei os boatos como superstição de mercadores cansados. Caravanas que pernoitavam entre as pedras partidas da planície diziam acordar com o fogo ainda em brasa, as sentinelas de pé e o perímetro intacto — nenhum rastro na lama, nenhum galho partido, nenhum bater de asas no céu cinzento. Ainda assim, ao abrirem os olhos na primeira luz da manhã, encontravam uma única pena negra.',
      'Nunca são duas. Nunca estão sujas de cinza, orvalho ou terra. Aparecem pousadas com cuidado perturbador: sobre o peito de quem dormia, dobradas na borda da manta, enfiadas no couro da bainha ou cravadas na terra úmida exatamente diante da entrada da tenda.',
      'Eu mesmo só passei a acreditar quando aconteceu com a nossa escolta, três dias além da última ruína de vigia. Montamos acampamento numa depressão seca, longe do vento. Fizemos turnos duplos; dois homens despertos a cada quarto da noite, olhos fixos no escuro e ouvidos atentos a qualquer estalo. Ninguém dormiu no posto. Ninguém viu uma sombra sequer cruzar a linha das tochas.',
      'Ao amanhecer, o silêncio pesava sobre as tendas como chumbo. Quando sacudi o manto para recolher meus pertences, ela escorregou para a minha palma. Uma pena negra, lisa, fria ao toque — estreita e bem talhada, quase como aquelas que os escribas usam para escrever.',
      'Procurei ao redor buscando algum corvo morto, alguma ave noturna que tivesse sobrevoado a fumaça. Nada. Quem conhece os Campos Ermos sabe que quase nenhum pássaro se arrisca a voar sobre aquelas terras estéreis, muito menos tão baixo a ponto de deixar algo dentro de uma tenda fechada.',
      'Desde aquela manhã, comecei a ouvir outros sobreviventes com mais atenção. Os relatos nunca são iguais no que acontece depois, mas todos começam do mesmo jeito: um sono pesado demais, sem sonhos lembrados, seguido por um despertar gelado e a sensação incômoda de que alguém esteve inclinado a um palmo do seu rosto durante a madrugada, apenas observando.',
      'Alguns queimam a pena assim que a veem — e juram que ela não solta fumaça, apenas se desfaz em pó escuro com cheiro de tinta velha e ferro. Outros a guardam no fundo da mochila, incapazes de jogá-la fora, como se temessem ofender seja lá o que a deixou ali. E há os que, dias depois de deixarem os Campos Ermos, acordam novamente no meio da noite certos de ouvir o arranhar leve de uma ponta seca escrevendo do lado de fora da porta.',
      'Não sei se são aviso, marcação ou sentença. Só sei que os Campos Ermos não esquecem quem acende fogueira em seu ventre. Se precisar dormir sob aquele céu aberto, mantenha o fogo alto, não feche os olhos sozinho — e se acordar com uma pena negra ao alcance dos dedos, levante acampamento antes que o sol termine de subir.',
      '(Trecho arrancado de um diário de batedor encontrado num marco de pedra na borda dos Campos Ermos — assinatura ilegível)',
    ],
  },
];
