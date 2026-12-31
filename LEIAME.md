# Meu Inglês Diário 3.0

## Publicar no GitHub Pages (só pelo navegador)
1. Baixe o `meu-ingles-3.zip` e extraia (no celular, pelo app de arquivos).
2. Antes de trocar, abra o repositório atual e guarde uma cópia do `index.html` antigo.
3. Em github.com, abra **o mesmo repositório** da V1 (assim o endereço não muda e os dados são migrados).
   No celular, se faltar algum botão, ative "Site para computador".
4. **Add file → Upload files**, selecione todos os arquivos extraídos (soltos, sem pasta) e toque em **Commit changes**.
5. Se o seu arquivo antigo se chama `index.html..html`, apague-o depois.
6. **Settings → Pages → Deploy from a branch → main / (root) → Save**.
7. Espere alguns minutos, abra `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/` e, no menu do navegador, "Adicionar à tela inicial".

Para atualizar no futuro, envie os arquivos alterados do mesmo jeito. Se mudar algo, altere também o nome do cache em `sw.js`.

## Estrutura
| Arquivo | Conteúdo |
|---|---|
| index.html, styles.css | página e visual |
| data-v1.js, data-v2.js | conteúdo original das duas versões |
| data-ex.js, data-v3.js, data-q.js | exemplos, fases B2/C1 e exercícios |
| store.js | armazenamento, migração |
| core.js, views.js, app.js | regras, telas, eventos |
| sw.js, manifest.webmanifest, icon-*.png | uso offline e ícone |

## Preservado
- Da V1: visual, 12 semanas, expressões, gramática, prompts, 8 técnicas, atividades de 35 min, tempos mortos, configuração digital, biblioteca, favoritos, vistos, sequência, data de início.
- Da V2: vocabulário temático, sugestões de leitura, debates, prompts de correção, itens pessoais, rotina mínima.

## Adicionado
Modos 60/25 min, cinco abas, revisão espaçada, exportação para Anki, exercícios das quatro habilidades, avaliações, fases B1/B2/C1, pastas, filtros, recomendações por regra, caderno de lacunas, gravador, backup, IndexedDB e uso offline.

## Mudanças e correções
- A navegação "Barril / Imersão / Semana" virou "Biblioteca / Praticar / Progresso".
- O bloco de 35 min foi dividido nos blocos 20/20/10 do modo completo; as atividades longas continuam em Praticar.
- O timer agora pausa, retoma e sobrevive a recarregar a página (antes se perdia).
- A V1 não tinha backup; agora tem exportação e importação.
- A dependência de `window.claude.use` (da V2) foi removida.
- A V1 repetia a semana 12 depois do fim; agora as unidades voltam em revisão desde a primeira.

## Limitações
- **Sem IA integrada.** Correção de fala e escrita é feita no Copilot ou com pessoas; no app, é autoavaliação.
- **Listening** usa a voz sintética do aparelho, não fala natural. Os textos de reading e listening são curtos.
- **Conteúdo:** B1 tem 12 unidades; B2 e C1 têm 9 cada. Para 12 a 24 meses, é pouco: depois elas voltam como revisão.
- **Vocabulário:** nem todo termo da V2 tem frase de exemplo (há link para o Cambridge). Categorias marcadas "estimada" foram deduzidas por regra. Níveis são estimativas.
- A maioria dos links da biblioteca são **buscas**.
- Os dados ficam só neste navegador, sem sincronizar entre aparelhos. Exporte backup toda semana.
- **Dados antigos:** a migração é automática só se a V1 rodava no mesmo endereço `usuario.github.io`, no mesmo navegador. Se você abria o arquivo direto no aparelho, não há como importar.
- Offline funciona depois da primeira visita; vídeos, podcasts e links precisam de internet.

## Testado / não testado
Testado em Chromium automatizado (tela de 320 px), servido por um servidor local.
**Não testado:** publicação real no GitHub Pages, celular físico, Safari/iPhone, áudio da voz sintética e gravação pelo microfone.

## Para o futuro
Mais unidades B2/C1, áudios gravados, sincronização entre aparelhos e correção por IA (exige serviço externo).
