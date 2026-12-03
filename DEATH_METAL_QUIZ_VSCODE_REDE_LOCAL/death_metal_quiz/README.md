# DEATH METAL QUIZ — Visual Studio Code

Projeto de quiz sobre Death Metal, feito em HTML, CSS e JavaScript com Three.js. Esta versão está preparada para ser editada no Visual Studio Code e executada com a extensão Live Server. **Não é necessário instalar Python nem usar `py -m http.server`.**

## 1. Abrir o projeto

1. Extraia o arquivo ZIP para uma pasta do computador.
2. Abra o Visual Studio Code.
3. Vá em **File > Open Folder...** (Arquivo > Abrir Pasta...).
4. Selecione a pasta `death_metal_quiz` — a que contém `index.html`, `style.css` e a pasta `js`.

## 2. Instalar a extensão Live Server

1. No VS Code, clique no ícone **Extensions** (quadrados na barra lateral) ou pressione `Ctrl + Shift + X`.
2. Pesquise por **Live Server**.
3. Instale a extensão **Live Server**, de Ritwick Dey.
4. Se o VS Code solicitar, permita a instalação.

O arquivo `.vscode/extensions.json` também recomenda essa extensão quando a pasta é aberta.

## 3. Executar o jogo

1. No Explorer do VS Code, clique com o botão direito em `index.html`.
2. Escolha **Open with Live Server**.
3. O navegador abrirá o jogo em um endereço parecido com `http://127.0.0.1:5500`.

Alternativa: abra `index.html` no editor e clique em **Go Live**, no canto inferior direito do VS Code.

Para encerrar, volte ao VS Code e clique em **Port: 5500** na barra inferior, ou feche a janela/aba do servidor conforme a extensão indicar.

## 4. Abrir o jogo no celular (mesma rede Wi-Fi)

**Importante:** `127.0.0.1` e `localhost` apontam para o próprio aparelho. No celular, esses endereços apontam para o celular, não para o computador.

1. Conecte o computador e o celular à **mesma rede Wi-Fi**.
2. No computador, inicie o jogo pelo Live Server (`Go Live`).
3. No Windows, abra o PowerShell e execute `ipconfig`.
4. Localize o adaptador Wi-Fi e copie o **Endereço IPv4** (geralmente algo como `192.168.1.100`).
5. No celular, abra `http://ENDERECO-IP-DO-PC:5500` — por exemplo, `http://192.168.1.100:5500`.
6. Se o Windows perguntar, permita o acesso do Visual Studio Code/Node.js à rede **Privada** no Firewall do Windows.

A configuração deste projeto faz o Live Server escutar em `0.0.0.0`, para aceitar conexões de outros aparelhos da rede local. Não use o IP público da internet. Se não abrir, confira se ambos estão no mesmo Wi-Fi, se a rede não tem isolamento de dispositivos (rede de convidados) e se o firewall permite conexões TCP na porta 5500.

## 5. Requisitos

- Visual Studio Code.
- Extensão Live Server.
- Navegador moderno.
- Conexão com a internet para carregar Three.js e as fontes externas por CDN.

Não abra o arquivo diretamente por `file://`. Use sempre o Live Server, pois o jogo utiliza módulos JavaScript.

## Estrutura

```text
death_metal_quiz/
├── .vscode/
│   ├── extensions.json
│   ├── settings.json
│   └── tasks.json
├── index.html
├── style.css
├── README.md
└── js/
    ├── game.js
    └── questions.js
```

## Editar o jogo

- `index.html`: estrutura das telas e elementos.
- `style.css`: cores, layout, tipografia e efeitos visuais.
- `js/game.js`: regras, pontuação, cronômetro, vidas, ranking e navegação.
- `js/questions.js`: banco de perguntas e respostas.

O Live Server atualiza o navegador automaticamente quando você salva alterações nos arquivos.

## Jogabilidade

- 15 perguntas sorteadas de um banco inicial de 30.
- Dificuldade progressiva, 3 vidas e cronômetro de 20 segundos.
- Pontuação variável, dicas e explicações.
- Ranking local no navegador (`localStorage`) e revisão de erros.
- Efeitos sonoros sintetizados, com opção de desligar.
- Cena visual 3D com Three.js.

O ranking fica salvo no navegador e dispositivo utilizados; não é um ranking online compartilhado.
