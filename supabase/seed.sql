-- Seed de exemplo para testar o projeto localmente
-- Execute APÓS rodar schema.sql

insert into categorias (nome, slug) values
  ('Freios',       'freios'),
  ('Motor',        'motor'),
  ('Suspensão',    'suspensao'),
  ('Elétrica',     'eletrica'),
  ('Transmissão',  'transmissao');

insert into produtos (nome, slug, descricao, marca, modelo, ano_inicial, ano_final, motor, codigo_peca, preco_referencia, ativo, destaque)
values
  (
    'Pastilha de Freio Dianteira',
    'pastilha-freio-dianteira-hb20-2012-2019-1-0',
    'Jogo de pastilhas dianteiras para Hyundai HB20 1.0 2012-2019. Alta performance de frenagem.',
    'Hyundai', 'HB20', 2012, 2019, '1.0', 'HB20-PFD-10', 89.90,
    true, true
  ),
  (
    'Bomba de Combustível',
    'bomba-de-combustivel-gol-g5-2009-2014-1-6',
    'Bomba de combustível elétrica para VW Gol G5 1.6 2009-2014.',
    'Volkswagen', 'Gol', 2009, 2014, '1.6', 'VW-BC-G5-16', 189.90,
    true, true
  ),
  (
    'Kit Correia Dentada',
    'kit-correia-dentada-uno-2010-2015-1-4',
    'Kit completo correia dentada + tensor + correia acessórios para Fiat Uno 1.4 2010-2015.',
    'Fiat', 'Uno', 2010, 2015, '1.4', 'FIAT-KCD-UNO14', 149.90,
    true, true
  ),
  (
    'Amortecedor Dianteiro',
    'amortecedor-dianteiro-onix-2013-2019-1-4',
    'Par de amortecedores dianteiros para Chevrolet Onix 1.4 2013-2019.',
    'Chevrolet', 'Onix', 2013, 2019, '1.4', 'GM-AMD-ONIX14', 259.90,
    true, true
  );
