# Nutri Laranjeira

Site de apresentação e agendamento de atendimentos nutricionais, desenvolvido com HTML, CSS e JavaScript.

## Páginas

Cada tela fica em sua própria pasta dentro de `pages/`, com arquivos próprios de HTML, CSS e JavaScript:

- Início, sobre, equipe, serviços e agenda
- Resumo, dados de contato, pagamento e confirmação
- Dúvidas frequentes, entrada e criação de conta

A página inicial é `pages/inicio/index.html`; o arquivo `index.html` na raiz encaminha para ela. Os quatro perfis exibidos em `pages/equipe/` são conceituais e devem ser substituídos por informações reais antes de apresentar o site como uma equipe existente.

## Fluxo de atendimento

Início → Serviços → Agenda → Resumo → Dados de contato → Pagamento → Confirmação. O carrinho e o horário selecionado são mantidos durante a navegação.

## Publicação

Site publicado na Vercel: [nutri-laranjeira.vercel.app](https://nutri-laranjeira.vercel.app).

Para usar com clientes, conecte primeiro um serviço seguro de autenticação, disponibilidade de horários, armazenamento dos agendamentos e processamento de pagamentos. Não solicite dados de cartão nesta versão.

O cadastro atual é uma demonstração: as contas ficam salvas no navegador em que foram criadas e não são sincronizadas entre dispositivos.
