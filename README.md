# DM Informática

<p align="center">
  <strong>Soluções em tecnologia, desenvolvimento e suporte de informática.</strong>
</p>

<p align="center">
  Site institucional desenvolvido para apresentar os serviços da DM Informática, divulgar conteúdos e disponibilizar ferramentas digitais para clientes.
</p>

---

## Sobre o projeto

O **DM Informática** é um site institucional com identidade visual própria, desenvolvido para reunir em um único ambiente a apresentação da empresa, seus serviços, programas, downloads, vídeos e canais de atendimento.

Além das páginas públicas, o projeto conta com ferramentas administrativas personalizadas para facilitar a atualização dos conteúdos e a criação de páginas e orçamentos.

🌐 **Acesse o site:** [DM Informática](https://tisemcaos.github.io/dminformatica/)

---

## Funcionalidades

### Área pública

- **Página inicial:** apresentação da DM Informática e destaques do conteúdo.
- **Programas:** catálogo de softwares e ferramentas.
- **Downloads:** área de acesso aos arquivos e programas disponibilizados.
- **Vídeos:** catálogo de vídeos e conteúdos relacionados à tecnologia.
- **Serviços:** apresentação dos serviços oferecidos, com categorias, descrições e valores.
- **Contato:** informações e canais de atendimento, incluindo WhatsApp e redes sociais.
- **Orçamento:** ferramenta para montar uma proposta com os serviços selecionados.

### Ferramentas administrativas

- **Painel administrativo:** gerenciamento dos conteúdos do site.
- **Catálogo em JSON:** organização de programas, downloads, serviços e informações em arquivos de dados.
- **Importação e exportação:** atualização e transferência dos dados por meio de arquivos JSON.
- **Gerador de páginas:** ferramenta para auxiliar na criação e atualização de páginas de conteúdo.
- **Gerenciamento de serviços:** cadastro e edição de serviços, descrições, categorias, ícones e preços.

> Observação: os recursos administrativos são implementados conforme a estrutura atual do projeto. O armazenamento baseado em arquivos JSON não equivale a um CMS com banco de dados e autenticação multiusuário.

---

## Tecnologias utilizadas

- **HTML5** — estrutura das páginas.
- **CSS3** — estilos, identidade visual e responsividade.
- **JavaScript** — interações, filtros, formulários e ferramentas administrativas.
- **JSON** — armazenamento estruturado dos catálogos e conteúdos.
- **Font Awesome** — biblioteca de ícones.
- **Git e GitHub** — versionamento e publicação.
- **GitHub Pages** — hospedagem do site.

---

## Estrutura do projeto

A organização pode variar conforme a evolução do site. A estrutura principal segue esta divisão:

```text
DM-INFORMATICA/
├── index.html
├── programas.html
├── downloads.html
├── videos.html
├── servicos.html
├── contato.html
├── admin.html
├── gerador.html
├── orcamento.html
│
├── css/
│   └── arquivos de estilos
│
├── js/
│   └── scripts e funcionalidades
│
├── config/
│   ├── catalog.json
│   └── services.json
│
├── dados/
│   ├── home-content.json
│   └── videos.json
│
├── paginas/
│   └── páginas individuais de conteúdo
│
└── README.md
```

---

## Executar localmente

Como o projeto utiliza arquivos JSON carregados pelo navegador, recomenda-se executar um servidor HTTP local em vez de abrir os arquivos HTML diretamente.

### Opção 1 — Python

1. Instale o Python, caso ainda não esteja instalado.
2. Abra o terminal na pasta principal do projeto.
3. Execute:

```bash
python -m http.server 8000
```

4. Acesse no navegador:

```text
http://localhost:8000
```

Para encerrar o servidor, pressione `Ctrl + C` no terminal.

### Opção 2 — Visual Studio Code

Também é possível utilizar a extensão **Live Server**:

1. Abra a pasta do projeto no Visual Studio Code.
2. Instale a extensão Live Server.
3. Clique com o botão direito em `index.html`.
4. Selecione **Open with Live Server**.

---

## Atualização dos conteúdos

Os catálogos e conteúdos são organizados em arquivos JSON. Ao editar esses arquivos, preserve a estrutura e os nomes das propriedades esperadas pelos scripts do site.

| Arquivo | Finalidade |
|---|---|
| `config/catalog.json` | Catálogo de programas e downloads |
| `config/services.json` | Serviços, categorias, preços e descrições |
| `dados/home-content.json` | Conteúdos e destaques da página inicial |
| `dados/videos.json` | Catálogo de vídeos |

### Cuidados ao atualizar

- Faça uma cópia de segurança antes de alterar os arquivos.
- Preserve a sintaxe JSON: aspas duplas, vírgulas e colchetes.
- Não remova propriedades utilizadas pelo JavaScript sem revisar as dependências.
- Teste as alterações localmente antes de publicar.
- Confira links, imagens, ícones e caminhos dos arquivos.

---

## Publicação no GitHub Pages

O projeto pode ser versionado pelo GitHub e publicado com o GitHub Pages.

1. Envie os arquivos do projeto para um repositório GitHub.
2. Acesse **Settings → Pages**.
3. Em **Build and deployment**, selecione a publicação a partir de uma branch.
4. Escolha a branch principal (por exemplo, `main`) e a pasta `/ (root)`.
5. Salve as configurações e aguarde a publicação.

Depois da configuração inicial, novas alterações enviadas ao repositório poderão atualizar o site publicado.

---

## Contato e redes sociais

- **WhatsApp:** [Fale com a DM Informática](https://wa.me/5531999291567)
- **E-mail:** [dminformatica.2020@gmail.com](mailto:dminformatica.2020@gmail.com)
- **Instagram:** [@tisemcaos](https://www.instagram.com/tisemcaos)
- **YouTube:** [TI Sem Caos](https://www.youtube.com/@TiSemCaos)
- **GitHub:** [DougDiasInfo](https://github.com/DougDiasInfo)

---

## Licenciamento e uso

Este repositório contém o código e os recursos do site da DM Informática. Antes de reutilizar, redistribuir ou comercializar qualquer parte do projeto, verifique a titularidade dos arquivos, imagens, marcas, bibliotecas e demais recursos de terceiros.

Softwares, marcas e serviços citados no catálogo pertencem aos seus respectivos titulares. A inclusão no site não representa afiliação ou endosso, salvo indicação expressa.

---

<p align="center">
  Desenvolvido com dedicação pela <strong>DM Informática</strong>.
  <br>
  Tecnologia, criatividade e soluções para simplificar o dia a dia.
</p>
