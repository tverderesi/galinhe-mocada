# galinhe-mocada

Uma transmissão estática de mensagens codificadas em Base64.

## Editando as mensagens

Cada item de `citations.json` é uma string Base64. Para codificar uma nova mensagem no navegador:

```js
btoa(unescape(encodeURIComponent('Sua mensagem aqui')))
```

O site decodifica e exibe uma mensagem por vez. Quando há mais de uma, a transição usa um fade e aparecem os botões Anterior, Reproduzir/Pausar e Próxima. Se a pessoa prefere movimento reduzido, a reprodução começa pausada e não há fade. Não há dependências nem etapa de build.
