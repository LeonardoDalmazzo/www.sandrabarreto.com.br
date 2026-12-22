# Contato por e-mail

O WhatsApp é o canal principal de agendamento. Como alternativa, o formulário envia uma mensagem à equipe. A reserva depende da confirmação da Sandra.

## Configuração da hospedagem

Publique a pasta `api/` junto com a home. Use HTTPS e PHP 8.2 ou superior com `mail()` habilitada. A conta do PHP precisa de permissão para criar uma pasta privada em `sys_get_temp_dir()`, fora da raiz pública.

Configure as variáveis de ambiente no servidor que executa o PHP.

| Variável | Valor |
| --- | --- |
| `SANDRA_CONTACT_TO` | Endereço confirmado da caixa de atendimento. Obrigatório. |
| `SANDRA_CONTACT_FROM` | Remetente autorizado pela hospedagem. O padrão é `site@sandrabarreto.com.br`. |

Na hospedagem compartilhada, confirme no cPanel a versão do PHP e a autorização do remetente. Se o Apache permitir `SetEnv` e repassar essas variáveis ao PHP, inclua as diretivas abaixo no `.htaccess` de `api/contact/` na hospedagem. Substitua o marcador pelo e-mail de destino e preserve as diretivas existentes. Caso o provedor gerencie as variáveis por outro mecanismo, solicite ao suporte a configuração para o domínio.

```apache
SetEnv SANDRA_CONTACT_TO "SUBSTITUA_PELO_EMAIL_AUTORIZADO"
SetEnv SANDRA_CONTACT_FROM "site@sandrabarreto.com.br"
```

Sem um destinatário válido, o formulário responde com HTTP 503 e orienta o visitante a usar o WhatsApp. O remetente e o destinatário ficam sob controle do servidor. O endereço do visitante entra em `Reply-To` e no corpo da mensagem em texto simples e HTML. Um HTTP 200 indica que o transporte aceitou a mensagem. Para confirmar a entrega, faça um teste autorizado e verifique a caixa de entrada e o spam.

## Testes locais

```powershell
py -B scripts/validate-contact.py
php -d disable_functions=mail -S 127.0.0.1:8080 -t .
```

O verificador aceita `--php` com o caminho do executável e substitui o transporte por uma captura temporária. No servidor local acima, use `http://127.0.0.1:8080/#contato` para testar as validações e o estado de indisponibilidade sem envio real.

## Funcionamento

`api/contact/index.php` recebe POST de mesma origem em `application/x-www-form-urlencoded`, com até 32 KiB. Os campos são `nome` (2–100 caracteres), `email` (até 254), `telefone` (opcional, com DDD, até 20), `mensagem` (10–2.000) e `website` (campo antispam que deve permanecer vazio). Com `Accept: application/json`, a resposta inclui `ok`, `message` e `errors` por campo. O envio convencional recebe uma página HTML.

Dados inválidos retornam 422. Em dez minutos, são permitidas até cinco tentativas por IP e 500 no total. Mensagens idênticas em processamento ou aceitas retornam 409. Excesso de tentativas retorna 429. Uma falha de transporte permite repetir a mensagem e conta como tentativa.

O controle usa um arquivo temporário com trava, horários e identificadores HMAC. Os registros vencidos são descartados na próxima atualização. O conteúdo fica na caixa de atendimento. Em caso de 503, procure `[sandra-contact]` no log do PHP para identificar a etapa de configuração, controle de tentativas ou transporte.
