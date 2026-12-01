# Nutri Laranjeira — Atendimento e Agendamento

Projeto acadêmico responsivo para a nutricionista fictícia **Dra. Helena Vasconcelos (CRN-2 12345, fictício)**. Feito com HTML, CSS e JavaScript.

## Organização

Cada tela tem sua própria pasta com um arquivo HTML, CSS e JavaScript:

```text
pages/
  inicio/       index.html, style.css, script.js
  sobre/        index.html, style.css, script.js
  servicos/     index.html, style.css, script.js
  agenda/       index.html, style.css, script.js
  agendamento/  index.html, style.css, script.js
  dados/        index.html, style.css, script.js
  pagamento/    index.html, style.css, script.js
  confirmacao/  index.html, style.css, script.js
  extras/       index.html, style.css, script.js
img/helena.svg  ilustração da profissional fictícia
```

Cada pasta de tela contém seu próprio CSS e JavaScript, sem depender de arquivos principais nas pastas `css/` ou `js/`.

## Telas e fluxo

Início → Sobre → Serviços → Agenda → Resumo do agendamento → Dados do paciente → Pagamento → Confirmação. A pasta `extras` contém perguntas frequentes e uma calculadora educativa. A tela inicial é `pages/inicio/index.html`; o `index.html` na raiz encaminha para ela.

Na página inicial, filtre os atendimentos por modalidade e busque por consulta, acompanhamento ou especialidade. Os atalhos levam à lista com os resultados correspondentes.

Abra `index.html` em um navegador atualizado. O cupom demonstrativo é `PRIMEIRA10`.

## Importante

O projeto não faz reservas, cobranças ou envio de dados para serviços externos. Horários, PIX e cartões são simulações. Use informações fictícias ao apresentar o trabalho. Os dados do paciente permanecem apenas na sessão do navegador. A calculadora é educativa e não substitui uma avaliação profissional.

