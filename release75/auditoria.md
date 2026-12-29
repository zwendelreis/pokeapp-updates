# Cobertura do catálogo em 29/12/2026

A base 6.12.3 contém 21.439 registros internacionais, 13.361 japoneses e 4 locais. A versão 6.12.4 inclui 41.186 registros após a integração das quatro cartas locais, antes de pacotes personalizados.

A conferência cruzou os 20.776 registros de 177 coleções em inglês de [Pokémon TCG Data](https://github.com/PokemonTCG/pokemon-tcg-data) com o catálogo e os índices de [TCGdex](https://github.com/tcgdex/cards-database) de cartas físicas. Os códigos de coleção, zeros à esquerda e números especiais exigem normalização. As coleções clássicas de Celebrações e de 30 anos usam numerações diferentes nas duas bases. Unown de EX Unseen Forces já está separado em exu. As quatro cartas locais permanecem acessíveis, inclusive Eevee 101a e Sylveon 92a, vinculados às respectivas expansões. Há 53 variantes novas de Sol e Lua e duas promos MEP novas.

As promos foram confrontadas com as listas [MEP](https://bulbapedia.bulbagarden.net/wiki/MEP_Black_Star_Promos_(TCG)), [S-P](https://bulbapedia.bulbagarden.net/wiki/S-P_Promotional_cards_(TCG)), [SV-P](https://bulbapedia.bulbagarden.net/wiki/SV-P_Promotional_cards_(TCG)) e [M-P](https://bulbapedia.bulbagarden.net/wiki/M-P_Promotional_cards_(TCG)). A carta MEP 118 tem imagem de referência em inglês disponibilizada por [Zukan](https://www.zukan.com.br/cards/MEP-118). A 119 não tinha identificação confirmada. Números vagos e lançamentos futuros não foram preenchidos por inferência.

As fichas japonesas complementares abrangem 77 coleções, com dados do TCGdex, das listas de expansão da Bulbapedia e do [índice japonês do Serebii](https://www.serebii.net/card/japanese.shtml). Alguns nomes aparecem em inglês. Em séries sem número impresso, a ordem da lista serve apenas para a chave interna. Fotos externas e preços dependem das fontes disponíveis. A conferência não certifica todas as variações físicas, idiomas, carimbos ou reimpressões mundiais.

Para repetir os testes com Node, extraia assets/www do APK e execute `node release75/check.cjs assets/www`. O teste percorre os registros, verifica chaves, buscas e preço da MEP 118, e simula a renderização das cores no canvas.
