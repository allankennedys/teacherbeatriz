# Beatriz Gomes Idiomas

Site one-page em HTML, CSS e JavaScript puros. No ar em https://beatrizgomesidiomas.agenciaalpi.com.br
(subdomínio da Agência Alpi na hospedagem Hostinger, pasta public_html/beatrizgomesidiomas).

- `index.html`: conteúdo
- `assets/css/site.css`: visual (opção 4 "Círculos do logo", escolhida em 08/12/2026; cores da identidade visual da escola)
- `assets/js/site.js`: menu do celular, depoimentos e formulário de interesse (página própria sem recarregar, uma pergunta por vez; envia as respostas por e-mail para beatrizelisgomes@gmail.com pelo FormSubmit)
- `assets/fonts`: Gabarito (títulos), Mulish (texto) e Bricolage Grotesque (frase do rodapé), licença OFL, hospedadas no próprio site (sofia-sans-condensed e fraunces sobraram das versões anteriores e não são usadas no site)
- `v1-guardada/`: a primeira versão (reprovada), para desfazer
- `opcoes/`, `opcoes2/` e `opcoes3/`: rodadas de opções de visual (não vão para o ar); `opcoes3/` tem 15 versões da seção de níveis e 15 fontes para o rodapé
- `publica.py`: envia para a Hostinger (`python3 -I publica.py` envia tudo; `python3 -I publica.py index.html` só o arquivo citado)

Depois de mudar CSS ou JS, aumentar o `?v=` no `index.html` para o navegador não usar a cópia antiga.

## Fontes do conteúdo

Briefing de 07/12/2026, formulário de interesse dela no Google Forms (perguntas, valores, condições) e PDF da identidade visual.

## Pendências

- Depoimentos de alunos: a seção "O que dizem os alunos" está com 4 cards de exemplo; trocar pelos reais (nome, @, tempo de aula, texto, foto) antes de publicar.
- Formulário por e-mail (FormSubmit): no primeiro envio pelo site publicado, a Beatriz precisa clicar em "Activate Form" no e-mail de confirmação.
- "Como funciona na prática": os três quadros brancos esperam as imagens (`assets/img/pratica-1.webp` a `pratica-3.webp`).
- Tamanho da turma: o briefing e a pergunta do formulário dizem até 4 alunos; a descrição do Google Forms diz até 5. O site usa 4.
- Contrato: a descrição do Google Forms fala em "contrato semestral" e em "antes dos 12 meses". O site só diz "sem fidelidade e sem multa, aviso prévio de 1 mês pago".
- Domínio próprio, quando houver.
# teacherbeatriz
