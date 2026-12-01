# Nutri Laranjeira – Plataforma de Agendamento

Site responsivo para a nutricionista fictícia **Dra. Helena Vasconcelos (CRN-2 12345, fictício)**, criado como trabalho de recuperação da disciplina Criação de Sites.

## Funcionalidades
- Cards de serviços/planos com filtro Online/Presencial e modal de detalhes
- Agenda interativa (datas dos próximos 14 dias, horários ocupados bloqueados)
- Resumo do agendamento: quantidade, remoção, cupom `PRIMEIRA10` (10%) e total automático
- Formulário com validação (CPF, WhatsApp/e-mail, objetivo)
- Pagamento: débito, crédito parcelado (até 3x sem juros; 4x–6x com 1,99% a.m.) e PIX simulado
- Comprovante de agendamento confirmado
- Extras: calculadora de IMC/TMB, FAQ em acordeão, dados salvos em `localStorage`
- Validação de validade futura do cartão, seleção acessível na agenda e proteção dos dados exibidos no comprovante

## Como usar
1. Baixe ou clone este repositório.
2. Abra `index.html` em um navegador atualizado. Não é necessário instalar dependências ou iniciar um servidor.
3. Escolha um serviço, selecione uma data e um horário disponível, preencha o formulário com dados fictícios e conclua a simulação.

## Importante
Este é um projeto acadêmico demonstrativo. A agenda, o PIX e o pagamento são simulados no navegador; não há cobrança nem envio de dados para um serviço externo. Use informações fictícias ao apresentar o projeto. O CRN e os dados profissionais apresentados também são fictícios.

## Estrutura
```
index.html
css/style.css
js/app.js
img/helena.svg
```
Tecnologias: HTML5, CSS3 (Flexbox/Grid, media queries) e JavaScript puro. O projeto não utiliza frameworks nem serviços externos; as fontes podem ser carregadas do Google Fonts quando houver conexão com a internet.

