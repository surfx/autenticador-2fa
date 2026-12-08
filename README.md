# Autenticador 2FA

![Autenticador 2FA](autenticator.png)

Extensão Chromium Manifest V3, com popup compacto em tema grafite/menta.

## Instalar

1. Extraia o ZIP.
2. Abra `chrome://extensions` ou `edge://extensions`.
3. Ative **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta extraída que contém `manifest.json`.

## Usar

- Clique em **Configurações** (engrenagem) para cadastrar manualmente uma conta, informando nome e segredo Base32. O mesmo formulário permite editar e excluir contas usando o lápis.
- Clique no cartão para copiar o código TOTP.
- O indicador circular mostra o tempo restante; o código se renova automaticamente.
- Clique no ícone QR para tentar localizar um QR `otpauth://totp` em elementos `<img>` da aba atual. Revise os dados antes de salvar.

## Limitações e segurança

- Segredos ficam em `chrome.storage.local`, **sem criptografia adicional**. Não use para contas críticas sem implementar proteção das chaves, backup e política de recuperação. Nunca compartilhe os segredos.
- A leitura de QR varre `` e `<canvas>` da aba atual. Usa `BarcodeDetector` quando disponível, com um decodador local (`vendor/jsqr.min.js`) de fallback para navegadores sem a API; no fallback, imagens de outra origem não podem ser lidas (limite de CORS). Iframes, SVGs e QR em CSS podem não ser detectados. O cadastro manual permanece disponível.
- Suporta TOTP SHA-1, 6 ou 8 dígitos, período configurável. HOTP e SHA-256/512 não estão implementados.
- Nenhum serviço externo é usado para gerar os códigos.
- O popup não permanece aberto quando você muda de aba, conforme comportamento padrão de extensões Chromium.
