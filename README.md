# Nutri Laranjeira

Site de apresentação e agendamento de atendimentos nutricionais, desenvolvido com HTML, CSS e JavaScript.

## Páginas

Cada tela fica em sua própria pasta dentro de `pages/`, com arquivos próprios de HTML, CSS e JavaScript:

- Início, sobre, serviços e agenda
- Resumo, dados de contato, pagamento e confirmação
- Dúvidas frequentes e acesso à conta

A página inicial é `pages/inicio/index.html`; o arquivo `index.html` na raiz encaminha para ela.

## Fluxo de atendimento

Início → Serviços → Agenda → Resumo → Dados de contato → Pagamento → Confirmação. O carrinho e o horário selecionado são mantidos durante a navegação.

## Publicação

O projeto está preparado para publicação na Vercel. Para usar com clientes, conecte primeiro um serviço seguro de autenticação, disponibilidade de horários, armazenamento dos agendamentos e processamento de pagamentos. Não solicite dados de cartão nesta versão.
