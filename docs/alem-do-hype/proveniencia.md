# Teste "Além do Hype": origem de cada estímulo

Versão do banco de itens: `v1-2026-12` (`AH_VERSAO` em `shared/alemDoHype.ts`).
Montado em 3 de dezembro de 2026.

Este arquivo é a prova do gabarito: diz, para cada imagem e cada texto, se veio
de gente ou de IA, de onde saiu, com que licença e como foi preparado. Ao trocar
qualquer estímulo, atualize este arquivo e mude a `AH_VERSAO`, porque a versão
vai gravada em cada resposta do estudo.

## Imagens

Todas têm 800 × 800 px, JPEG com qualidade 82, sem dados EXIF. Ficam em
`client/public/alem-do-hype-img/`. O tratamento foi o mesmo para as oito (corte quadrado
e redução), para que o tamanho e a compressão não entreguem a resposta.

### Fotos de câmera (4)

Vieram do Wikimedia Commons, todas marcadas como CC0 (domínio público). O corte
foi feito sobre a versão de 1280 px de largura servida pelo Commons.

| Item | Arquivo | Foto original | Autor | Data | Licença | Corte |
|---|---|---|---|---|---|---|
| im2 | f2.jpg | [Ruby - Bicolor cat on windowsill.jpg](https://commons.wikimedia.org/wiki/File:Ruby_-_Bicolor_cat_on_windowsill.jpg) | 0x0077BE (obra própria) | 01/12/2019 | CC0 | quadrado à esquerda |
| im3 | f3.jpg | [Steak Dinner (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Steak_Dinner_(Unsplash).jpg) | Eduardo Roda Lopes (Unsplash) | 29/01/2017 | CC0 | caixa (317, 0)–(1150, 833) |
| im5 | f5.jpg | [Sea boat framed by palm trees (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Sea_boat_framed_by_palm_trees_(Unsplash).jpg) | Anders Wideskott (Unsplash) | 14/01/2016 | CC0 | quadrado ao centro |
| im8 | f8.jpg | [Calle Carabobo en el Saladillo de Maracaibo 10.JPG](https://commons.wikimedia.org/wiki/File:Calle_Carabobo_en_el_Saladillo_de_Maracaibo_10.JPG) | Wilfredo Rodríguez (Wilfredor), obra própria | 2007 | CC0 | quadrado à direita |

SHA-1 do arquivo original no Commons (para conferir que a foto não foi trocada lá):

- im2: `18153b6ce0ec146f9d1660309f250a172eb7df8a`
- im3: `c5b985df99b212762479800b351001346cb63b5e`
- im5: `3e5d6b20fbee1175420fbe814314e026b7aaccbf`
- im8: `f92fdb1766b5e2559f543ab64f78d420e5626b0d`

Todas as quatro foram feitas antes de 2022, isto é, antes de existirem geradores
de imagem capazes de produzir uma foto assim. É o que sustenta chamá-las de
"foto de câmera".

### Imagens geradas por IA (4)

Geradas em 3 de dezembro de 2026 na ferramenta de imagens do vidIQ (modelo
`gpt_image_2_6`, proporção 1:1), uma tentativa por imagem, sem retoque. O pedido
foi escrito em inglês.

| Item | Arquivo | Identificador da geração | Pedido |
|---|---|---|---|
| im1 | f1.jpg | `job_05bff9d5-b32b-4a01-8c56-cc92eac227c7` | Candid amateur smartphone photo of an ordinary tabby cat resting on a sunlit windowsill inside a simple home, slightly imperfect framing, natural daylight, background a bit out of focus, realistic everyday snapshot, no text, no watermark |
| im4 | f4.jpg | `job_3ccc6f15-e60e-400a-9023-8f9d584ce5a0` | Amateur smartphone photo, seen from above at a slight angle, of a simple home-cooked lunch plate with white rice, beans, a grilled steak, a fried egg and lettuce and tomato salad on a wooden kitchen table, natural indoor light, casual everyday snapshot, no text, no watermark |
| im6 | f6.jpg | `job_1f54da8e-d751-4c9e-aa1c-87a559b7bae4` | Casual travel snapshot of a quiet tropical sandy beach with a few coconut palm trees, gentle waves and a partly cloudy sky, taken with a phone at midday, no people, slightly tilted horizon, realistic everyday photo, no text, no watermark |
| im7 | f7.jpg | `job_0fcd396e-40a5-423a-88f1-fc7079fc32a6` | Casual tourist snapshot of a narrow cobblestone street in an old colonial town with simple colorful one-story houses with wooden doors and windows, midday sun with hard shadows, no people, realistic everyday photo taken with a phone, no text, no signs, no watermark |

### Conferência dos arquivos publicados (SHA-256)

```
ec5dd4e9810f6b6fe5cbc68365bc4a893487c647e162460da7786371d2f6b2c1  f1.jpg
278b9341a21dfe6e796a1900496d88a7940a475c3bc5bee588fd89d2c8494b13  f2.jpg
0a8dd634fa18a318680012c3b68ecfef8c2a41a9e79a259f2d838611ce99f640  f3.jpg
585262226020d440e84629023df5bc8e3740d9e5438aef6c3b7fdcbf248d1cdf  f4.jpg
8cd7a025e7e6c24a74c6f70e1a0c9c37979358532bca1f5abaa3275b11ebca0a  f5.jpg
717b175dd55d520aeea576828e06b9da1933f3994ec3a72d54350146549b2fc3  f6.jpg
fbef8ebb34c6c49cc233ab7a9d15fbd9f5641dd2f085d3ee80ae17e539fb9173  f7.jpg
4f280d1188bed9bfba52ace53de180ba574f243425024011679c3d43ad0fec26  f8.jpg
```

## Textos

Cada gênero tem um par: um texto de pessoa e um de IA.

### Escritos por pessoas (3)

Todos em domínio público no Brasil (os três autores morreram há mais de 70
anos). Transcrição tirada da Wikisource em português, com ortografia atualizada.

| Item | Autor | Obra | Publicação | Fonte da transcrição |
|---|---|---|---|---|
| tx1 | João do Rio (1881–1921) | "A rua", em *A alma encantadora das ruas* | livro de 1908 (a Wikisource transcreve a edição de 1910) | [A Alma Encantadora das Ruas/A Rua](https://pt.wikisource.org/wiki/A_Alma_Encantadora_das_Ruas/A_Rua) |
| tx3 | Lima Barreto (1881–1922) | crônica "O morcego" | *Correio da Noite*, 2 de janeiro de 1915 | [O morcego (Lima Barreto)](https://pt.wikisource.org/wiki/O_morcego_(Lima_Barreto)) |
| tx5 | Florbela Espanca (1894–1930) | soneto "Tédio", em *Livro de Mágoas* | 1919 | [Tédio (Florbela Espanca)](https://pt.wikisource.org/wiki/T%C3%A9dio_(Florbela_Espanca)) |

O trecho de Lima Barreto mantém o "nos enche" do original (um revisor trocaria
por "nos enchem"). Não foi corrigido de propósito: o comentário do gabarito fala
desse deslize.

**A conferir antes de divulgar o teste como pesquisa:** a data e o veículo da
crônica "O morcego" e o ano de cada livro foram tirados das páginas da
Wikisource. Vale confirmar numa edição impressa ou na Hemeroteca Digital da
Biblioteca Nacional.

### Escritos por IA (3)

Os textos tx2, tx4 e tx6 foram escritos em 3 de dezembro de 2026 pelo assistente
de IA que montou o teste (Claude, modelo `claude-fable-5-2`), sem edição humana
depois. O pedido, em cada caso, foi imitar o par humano:

- tx2: uma crônica de cidade no estilo do começo do século XX, do mesmo tamanho
  do trecho de João do Rio.
- tx4: o mesmo molde de frases do trecho de Lima Barreto, trocando o carnaval
  pela festa de São João.
- tx6: um terceto final de soneto, com reticências e repetição, à maneira de
  Florbela Espanca.

## Frases de "fato ou mito", respostas para conferir e situações de uso

Os itens mt1–mt6, cf1–cf4 e us1–us4 não são estímulos de origem (ninguém precisa
adivinhar quem fez). São frases e situações escritas para o teste, com apoio de
IA, em 3 de dezembro de 2026. O gabarito e o comentário de cada um estão em
`shared/alemDoHype.ts`.

**A conferir pela autora antes de divulgar:** ler os 14 itens e os comentários
do gabarito e confirmar que cada afirmação está correta e bem fundamentada.

## Regras para trocar um estímulo

1. Foto de câmera: só de acervo com licença CC0 ou domínio público, com data
   anterior a 2022 e autor identificado. Registrar o link e o SHA-1 do original.
2. Imagem de IA: registrar ferramenta, modelo, data e o pedido inteiro.
3. Texto de pessoa: só em domínio público, com obra, ano e fonte da transcrição.
4. Texto de IA: registrar modelo, data e o que foi pedido.
5. Mesmo tratamento para os dois lados do par (tamanho, corte, compressão).
6. Mudar a `AH_VERSAO` e atualizar este arquivo no mesmo commit.
