export interface Artigo {
  slug: string
  titulo: string
  resumo: string
  categoria: string
  data: string
  leitura: string
  conteudo: string // HTML simples
}

export const artigos: Artigo[] = [
  {
    slug: 'como-escolher-pastilha-freio',
    titulo: 'Como escolher a pastilha de freio certa para o seu carro',
    resumo: 'Pastilhas originais, semimetálicas ou cerâmicas? Entenda as diferenças e saiba qual é a melhor escolha para o seu veículo e estilo de direção.',
    categoria: 'Freios',
    data: '10 fev 2026',
    leitura: '4 min',
    conteudo: `
<p>A pastilha de freio é um dos componentes de segurança mais importantes do seu veículo. Escolher o tipo errado pode comprometer a frenagem, aumentar o desgaste do disco e até colocar sua vida em risco.</p>

<h2>Tipos de pastilha de freio</h2>

<h3>Pastilha original (OEM)</h3>
<p>Fabricada pelo mesmo fornecedor que equipa o veículo de fábrica. Garante o desempenho especificado pelo fabricante, baixo ruído e vida útil equilibrada. Ideal para uso urbano e quem não quer arriscar.</p>

<h3>Pastilha semimetálica</h3>
<p>Contém entre 30% e 65% de metal na composição. Oferece excelente dissipação de calor e durabilidade, mas pode ser mais agressiva ao disco e gerar mais pó de freio. Indicada para quem percorre longas distâncias ou usa o carro em terrenos acidentados.</p>

<h3>Pastilha cerâmica</h3>
<p>Produz pouco pó, gera menos ruído e é mais suave com os discos. Tem boa performance em temperatura moderada. Opção premium para veículos de passeio e motoristas que priorizam conforto.</p>

<h3>Pastilha orgânica (NAO)</h3>
<p>Composta por fibras orgânicas. É silenciosa e macia com os discos, mas desgasta mais rapidamente e perde eficiência em altas temperaturas. Indicada apenas para uso urbano leve.</p>

<h2>Como identificar que a pastilha precisa ser trocada</h2>
<ul>
  <li>Barulho de chiado ou raspado ao frear</li>
  <li>Pedal de freio mais mole ou fundo</li>
  <li>Vibração no volante durante a frenagem</li>
  <li>Luz de alerta de freio acesa no painel</li>
  <li>Espessura abaixo de 3 mm (verifique com o mecânico)</li>
</ul>

<h2>Intervalo de troca recomendado</h2>
<p>Em média, as pastilhas duram entre <strong>30.000 e 50.000 km</strong>, dependendo do estilo de condução, peso do veículo e tipo de tráfego. Motoristas que freiam frequentemente ou dirigem em regiões montanhosas devem checar com mais frequência.</p>

<h2>Dica OrcaCar</h2>
<p>Sempre troque as pastilhas em pares (eixo dianteiro ou traseiro completo) para garantir frenagem equilibrada. E aproveite para verificar os discos — pastilha nova em disco desgastado compromete o resultado final.</p>
    `,
  },
  {
    slug: 'quando-trocar-correia-dentada',
    titulo: 'Quando trocar a correia dentada? Não ignore esse alerta',
    resumo: 'A correia dentada é uma das peças mais críticas do motor. Descubra qual o intervalo de troca recomendado e os sinais de desgaste.',
    categoria: 'Motor',
    data: '3 fev 2026',
    leitura: '5 min',
    conteudo: `
<p>A correia dentada sincroniza o movimento entre o virabrequim e o comando de válvulas. Parece simples, mas se ela romper em movimento, as consequências podem ser devastadoras — e o conserto, caríssimo.</p>

<h2>O que acontece se a correia dentada romper?</h2>
<p>Quando a correia parte em movimento, as válvulas do motor continuam se movendo sem sincronismo. O resultado quase certo é a colisão das válvulas com os pistões — dano grave ao motor, com custos de reparo que podem superar R$ 5.000.</p>

<h2>Intervalo de troca recomendado</h2>
<p>O intervalo varia conforme o fabricante, mas em geral:</p>
<ul>
  <li><strong>Carros populares (motor 1.0, 1.4)</strong>: a cada 60.000 km ou 4 anos</li>
  <li><strong>Motores 1.6 a 2.0</strong>: a cada 80.000 km ou 5 anos</li>
  <li><strong>Motores diesel</strong>: a cada 100.000 km ou 5 anos</li>
</ul>
<p>Sempre consulte o manual do proprietário do seu veículo — o fabricante especifica o intervalo exato.</p>

<h2>O que mais trocar junto com a correia?</h2>
<p>Aproveite a abertura do motor para trocar também:</p>
<ul>
  <li>Tensor da correia dentada</li>
  <li>Roletes de guia</li>
  <li>Bomba d'água (em muitos motores, é acionada pela mesma correia)</li>
</ul>
<p>O custo extra é pequeno comparado à mão de obra que seria necessária para trocar essas peças separadamente depois.</p>

<h2>Sinais de que a correia pode estar no limite</h2>
<ul>
  <li>Barulho de "batida" no motor, especialmente a frio</li>
  <li>Dificuldade para dar partida</li>
  <li>Perda de potência ou consumo aumentado</li>
  <li>Correia com rachaduras, ressecamento ou dentes desgastados (visível na revisão)</li>
</ul>

<h2>Dica OrcaCar</h2>
<p>Não espere o carro apresentar sintoma — a correia dentada costuma romper sem avisar. Se você não sabe quando foi a última troca, consulte um mecânico para inspeção imediata.</p>
    `,
  },
  {
    slug: 'amortecedor-vencido-como-identificar',
    titulo: 'Amortecedor vencido: 5 sinais que você não deve ignorar',
    resumo: 'Carro balançando, pneus desgastando de forma irregular, dificuldade de frenagem — veja como identificar que é hora de trocar o amortecedor.',
    categoria: 'Suspensão',
    data: '28 jan 2026',
    leitura: '3 min',
    conteudo: `
<p>O amortecedor é o elemento que controla o movimento das molas da suspensão. Quando ele falha, não é apenas o conforto que vai embora — a segurança do veículo fica comprometida de verdade.</p>

<h2>5 sinais de amortecedor vencido</h2>

<h3>1. Carro "balança" demais nas curvas e lombadas</h3>
<p>Se o veículo oscila para os lados em curvas ou continua balançando por vários ciclos após passar por um buraco, os amortecedores estão falhando na função de amortecer.</p>

<h3>2. Desgaste irregular dos pneus</h3>
<p>Amortecedor ruim faz o pneu "saltar" do asfalto durante o movimento. Isso cria desgaste em manchas ou "vieiras" no pneu — um diagnóstico visual fácil de perceber.</p>

<h3>3. Frenagem com oscilação ou aumento da distância</h3>
<p>Estudos mostram que amortecedores em mau estado podem aumentar a distância de frenagem em até 20%. Se o carro "mergulha" muito ao travar os freios, verifique a suspensão.</p>

<h3>4. Barulho ao passar em buracos</h3>
<p>Estalos, batidas ou rangidos ao passar em irregularidades da pista são sintomas clássicos de componentes da suspensão desgastados — inclusive o amortecedor.</p>

<h3>5. Vazamento de óleo no amortecedor</h3>
<p>Visível numa inspeção visual rápida embaixo do carro. Manchas de óleo escuro na haste do amortecedor indicam que o vedante rompeu e a peça perdeu a capacidade de amortecer.</p>

<h2>Com que frequência trocar?</h2>
<p>A recomendação geral é inspecionar a cada <strong>40.000 km</strong> e trocar quando necessário. Em estradas ruins ou uso urbano intenso, o desgaste é mais rápido.</p>

<h2>Dica OrcaCar</h2>
<p>Sempre troque amortecedores em pares (ambos dianteiros ou ambos traseiros). Trocar apenas um lado cria desequilíbrio na suspensão e pode causar outros problemas.</p>
    `,
  },
  {
    slug: 'pecas-originais-ou-paralelas',
    titulo: 'Peças originais ou paralelas? O que vale mais a pena?',
    resumo: 'Comparação honesta entre peças originais, remanufaturadas e paralelas. Quando economizar pode sair caro e quando faz todo sentido.',
    categoria: 'Guias',
    data: '20 jan 2026',
    leitura: '6 min',
    conteudo: `
<p>Uma das dúvidas mais comuns na hora de fazer uma revisão ou reparo é: vale a pena pagar mais pela peça original, ou a paralela resolve igual? A resposta honesta é: depende da peça e do caso.</p>

<h2>O que é cada tipo de peça?</h2>

<h3>Peça original (OEM)</h3>
<p>Fabricada pelo mesmo fornecedor que abastece a montadora. Tem as mesmas especificações da peça que veio de fábrica. Geralmente acompanha embalagem do fabricante original (Bosch, Valeo, TRW, etc.) ou embalagem da montadora.</p>

<h3>Peça legítima (aftermarket de qualidade)</h3>
<p>Fabricada por empresas autorizadas, com qualidade equivalente à original, mas sem o logotipo da montadora. Muitas vezes é produzida na mesma fábrica que a original. Costuma custar 20% a 40% menos.</p>

<h3>Peça paralela (pirata)</h3>
<p>Sem certificação, sem rastreabilidade, produzida sem controle de qualidade. O preço é baixo, mas o risco é alto — podem falhar rapidamente, causar danos a outros componentes e até acidentes.</p>

<h2>Quando a peça original faz diferença?</h2>
<ul>
  <li><strong>Freios</strong>: pastilha e disco — não arrisque na segurança</li>
  <li><strong>Suspensão</strong>: amortecedores, terminais, buchas de segurança</li>
  <li><strong>Injeção eletrônica</strong>: bicos injetores, sensores, TPS</li>
  <li><strong>Correia dentada e tensor</strong>: uma falha pode destruir o motor</li>
  <li><strong>Bomba de óleo e bomba d'água</strong>: componentes críticos para a lubrificação</li>
</ul>

<h2>Quando a peça aftermarket legítima é ótima escolha?</h2>
<ul>
  <li>Filtros de ar e cabine (marcas como Tecfil, Fram, Mann são excelentes)</li>
  <li>Velas de ignição (NGK é o padrão do mercado)</li>
  <li>Lâmpadas e itens de conforto</li>
  <li>Peças de carroceria (para-choque, espelho, farol)</li>
</ul>

<h2>Como identificar uma peça paralela?</h2>
<ul>
  <li>Preço muito abaixo do mercado (mais de 50% mais barato)</li>
  <li>Embalagem com textos errados, sem código de rastreio</li>
  <li>Vendedor sem nota fiscal</li>
  <li>Acabamento grosseiro, peso incorreto</li>
</ul>

<h2>Dica OrcaCar</h2>
<p>Na OrcaCar, trabalhamos exclusivamente com peças originais e aftermarket de marcas homologadas. Cada orçamento inclui a procedência da peça para que você decida com segurança.</p>
    `,
  },
  {
    slug: 'manutencao-preventiva-checklist',
    titulo: 'Checklist completo de manutenção preventiva do seu veículo',
    resumo: 'Lista com as principais revisões e intervalos recomendados pelos fabricantes. Evite surpresas caras na estrada.',
    categoria: 'Manutenção',
    data: '12 jan 2026',
    leitura: '7 min',
    conteudo: `
<p>Manutenção preventiva é muito mais barata do que manutenção corretiva. Um carro bem revisado também é mais seguro, consome menos combustível e tem maior valor de revenda. Use este checklist para não esquecer nada.</p>

<h2>A cada 10.000 km (ou 1 ano)</h2>
<ul>
  <li>✅ Troca de óleo do motor e filtro de óleo</li>
  <li>✅ Verificação do nível do líquido de arrefecimento</li>
  <li>✅ Verificação do fluido de freio</li>
  <li>✅ Calibração e rodízio dos pneus</li>
  <li>✅ Teste da bateria e do alternador</li>
  <li>✅ Verificação das escovas do limpador de para-brisa</li>
  <li>✅ Checagem das luzes (faróis, lanternas, setas)</li>
</ul>

<h2>A cada 20.000 km (ou 2 anos)</h2>
<ul>
  <li>✅ Troca do filtro de ar do motor</li>
  <li>✅ Troca do filtro de cabine (ar condicionado)</li>
  <li>✅ Troca do filtro de combustível</li>
  <li>✅ Verificação das pastilhas e discos de freio</li>
  <li>✅ Verificação das velas de ignição</li>
  <li>✅ Alinhamento e balanceamento</li>
  <li>✅ Verificação da suspensão (buchas, terminais, amortecedores)</li>
</ul>

<h2>A cada 40.000 km (ou 3-4 anos)</h2>
<ul>
  <li>✅ Troca das velas de ignição (platinum ou iridium)</li>
  <li>✅ Troca da correia de acessórios (alternador, direção)</li>
  <li>✅ Revisão completa do sistema de freios</li>
  <li>✅ Troca do fluido de freio (obrigatória a cada 2 anos, independente de km)</li>
  <li>✅ Verificação da correia dentada (e tensor)</li>
  <li>✅ Purga e troca do fluido da direção hidráulica</li>
</ul>

<h2>A cada 60.000–100.000 km</h2>
<ul>
  <li>✅ Troca da correia dentada + tensor + roletes + bomba d'água</li>
  <li>✅ Troca do líquido de arrefecimento</li>
  <li>✅ Verificação do câmbio (nível e condição do óleo)</li>
  <li>✅ Revisão geral da suspensão e direção</li>
</ul>

<h2>Itens a verificar mensalmente (você mesmo pode fazer)</h2>
<ul>
  <li>Nível do óleo do motor (varão de medição)</li>
  <li>Nível da água do radiador (reservatório)</li>
  <li>Pressão dos pneus (incluindo o estepe)</li>
  <li>Fluido do limpador de para-brisa</li>
  <li>Funcionamento dos freios (pedal firme?)</li>
</ul>

<h2>Dica OrcaCar</h2>
<p>Guarde todos os comprovantes de revisão. Além de ajudar a controlar os intervalos, eles valorizam o carro na hora da venda e provam ao comprador que o veículo foi bem cuidado.</p>
    `,
  },
  {
    slug: 'filtros-automotivos-guia',
    titulo: 'Filtros automotivos: tudo que você precisa saber',
    resumo: 'Filtro de ar, combustível, óleo e cabine. Entenda a função de cada um, como identificar o desgaste e com que frequência trocar.',
    categoria: 'Manutenção',
    data: '5 jan 2026',
    leitura: '5 min',
    conteudo: `
<p>Os filtros são peças simples, baratas e frequentemente ignoradas — mas são responsáveis por proteger os sistemas mais vitais do seu veículo. Negligenciá-los é um dos erros de manutenção mais comuns (e mais caros a longo prazo).</p>

<h2>Filtro de ar do motor</h2>
<p><strong>Função:</strong> Impede que poeira, areia e partículas entrem no motor.</p>
<p><strong>Sintomas de filtro sujo:</strong> Perda de potência, aumento do consumo de combustível, fumaça preta no escapamento.</p>
<p><strong>Intervalo de troca:</strong> A cada 15.000 a 20.000 km. Em regiões de estrada de terra, pode ser necessário trocar antes.</p>
<p><strong>Marcas recomendadas:</strong> Tecfil, Mann, Fram, Wix.</p>

<h2>Filtro de combustível</h2>
<p><strong>Função:</strong> Retém impurezas do combustível antes que cheguem aos bicos injetores ou carburador.</p>
<p><strong>Sintomas de filtro entupido:</strong> Falha de aceleração, engasgos em alta rotação, dificuldade de partida a quente.</p>
<p><strong>Intervalo de troca:</strong> A cada 20.000 a 30.000 km. Com combustível de má qualidade, pode ser necessário trocar antes.</p>

<h2>Filtro de óleo</h2>
<p><strong>Função:</strong> Remove partículas metálicas e impurezas do óleo lubrificante enquanto ele circula pelo motor.</p>
<p><strong>Intervalo de troca:</strong> Sempre junto com a troca de óleo. Nunca reutilize o filtro de óleo.</p>
<p><strong>Atenção:</strong> Um filtro de óleo entupido ou de má qualidade pode causar lubrificação insuficiente e danos graves ao motor.</p>

<h2>Filtro de cabine (ar condicionado)</h2>
<p><strong>Função:</strong> Filtra o ar que entra no habitáculo pelo sistema de ventilação e ar condicionado. Retém pólen, poeira e fungos.</p>
<p><strong>Sintomas de filtro sujo:</strong> Ar condicionado menos eficiente, mau cheiro ao ligar o ar, aumento do consumo do AC.</p>
<p><strong>Intervalo de troca:</strong> A cada 15.000 a 20.000 km, ou anualmente.</p>

<h2>Como identificar se o filtro precisa de troca?</h2>
<ul>
  <li>Filtro de ar: retire e observe — se estiver visivelmente escuro e cheio de sujeira, troque.</li>
  <li>Filtro de cabine: odor de mofo no ar-condicionado é sinal claro.</li>
  <li>Filtro de combustível: engasgos e falhas na aceleração sem outra causa aparente.</li>
  <li>Filtro de óleo: sempre troque junto com o óleo — sem exceção.</li>
</ul>

<h2>Dica OrcaCar</h2>
<p>Filtros são das peças mais baratas do carro — a troca de todos os quatro filtros (ar, cabine, combustível e óleo) dificilmente passa de R$ 200 em peças. Não vale o risco de deixar para depois.</p>
    `,
  },
]

export function getArtigoPorSlug(slug: string): Artigo | undefined {
  return artigos.find(a => a.slug === slug)
}
