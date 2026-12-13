# galinhe-mocada

Uma transmissão estática de mensagens codificadas em Base64.

## Editando as mensagens

Cada item de `citations.json` é uma string Base64. Para codificar uma nova mensagem no navegador:

```js
btoa(unescape(encodeURIComponent('Sua mensagem aqui')))
```

O site decodifica e exibe uma mensagem por vez. Quando há mais de uma, a transição usa um fade e aparecem os botões Anterior, Reproduzir/Pausar e Próxima. Se a pessoa prefere movimento reduzido, a reprodução começa pausada e não há fade. Os controles seguem o idioma do navegador (português brasileiro, inglês ou espanhol). Para testar um idioma, use `?lang=pt-BR`, `?lang=en` ou `?lang=es`. O idioma dos controles não muda o texto das mensagens. O GitHub Pages continua servindo os arquivos diretamente, sem dependências de execução nem etapa de build na publicação.

## Desenvolvimento

O código-fonte do player está em `app.ts`; `app.js` é o artefato gerado que o GitHub Pages carrega. Depois de editar o código, gere e inclua os dois arquivos no mesmo commit:

```sh
pnpm --package=typescript@5.9.3 dlx tsc
node --check app.js
```

`tests/player_browser.py` usa Playwright e mensagens fictícias. O teste inicia um servidor temporário no próprio processo em vez de ler as mensagens reais.

### Estado do player

- **Carregando → pronto ou indisponível.** Um arquivo vazio ou inválido não começa a reprodução. O texto decodificado entra como texto, nunca como HTML.
- **Pronto → uma mensagem ou sequência.** Uma mensagem não mostra controles. A sequência mantém a posição entre 1 e o total e navega em círculo.
- **Sequência → pausada ou reproduzindo.** Movimento reduzido começa em pausa e pula o fade. A guia oculta não agenda a próxima mensagem; um comando mais recente invalida uma transição anterior.
