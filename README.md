# Equilibra Corp.

Site institucional do projeto educacional da turma 17574 do Programa Jovem Aprendiz Espro.

**Bem-estar que transforma.** Saúde física e mental para ambientes de trabalho mais humanos.

[Acessar o site do projeto](https://rafaelmira23.github.io/equilibra-corp/)

## O que o site entrega

- Organiza a proposta, as frentes de atuação, os departamentos e as iniciativas da equipe em uma página responsiva.
- Permite explorar os resultados da pesquisa em porcentagens ou por número de pessoas e baixar os dados agregados em CSV.
- Oferece navegação por teclado nas abas dos departamentos. Os resultados da pesquisa já estão no HTML e podem ser consultados com JavaScript desativado.

## Como os dados chegam ao site

Os totais por categoria das 47 respostas ficam em `data/pesquisa.json`. O script em Node.js valida as contagens e as categorias, calcula os percentuais e usa os mesmos valores para gerar o gráfico no HTML e o CSV. Essa estrutura permite conferir as mudanças no Git e reduz o risco de divergência entre o site e a planilha.

1. **Atualizar os dados.** Registre o período, a pergunta, o número de participantes e os totais por categoria no JSON.
2. **Gerar os arquivos.** Execute `node scripts/atualizar-pesquisa.mjs` na raiz do projeto.
3. **Revisar a entrega.** Execute `node scripts/atualizar-pesquisa.mjs --check` e confira no Git o gráfico e o CSV gerados antes de publicar.

## Execução e publicação

Abra `index.html` no navegador para visualizar o site. O projeto usa HTML, CSS e JavaScript e é hospedado no GitHub Pages a partir da raiz da branch `main`. O Node.js é necessário para executar o gerador e a verificação dos dados. O `.nojekyll` permite servir os arquivos estáticos como estão no repositório.

## Organização

- `index.html`: conteúdo e estrutura do site.
- `assets/styles.css`: identidade visual e layouts responsivos.
- `assets/app.js`: menu, abas dos departamentos e alternância da unidade do gráfico.
- `assets/`: imagens da apresentação fornecida pela equipe.
- `data/`: totais da pesquisa em JSON e exportação em CSV.
- `scripts/atualizar-pesquisa.mjs`: validação e geração dos dados públicos da pesquisa.

## Conteúdo e escopo

Esta versão preserva o one pager inicial, baseado na apresentação fornecida em 16 de outubro de 2026. A apresentação em desenvolvimento enviada em 23 de outubro foi recebida como contexto para futuras revisões; seu conteúdo ainda não foi incorporado ao site.

A pesquisa apresenta 47 respostas coletadas em maio de 2026. As fotografias são ilustrativas e constam na apresentação original. As atividades estão identificadas como propostas.

A Equilibra Corp. é uma empresa fictícia de caráter educacional e não realiza atendimento clínico. Esta versão não contém painel administrativo, cadastro de pessoas ou coleta de dados. Uma futura área administrativa exigirá autenticação e armazenamento em um serviço de servidor separado do GitHub Pages.
