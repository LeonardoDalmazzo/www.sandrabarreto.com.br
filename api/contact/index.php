<?php
declare(strict_types=1);

ini_set('display_errors', '0');
require __DIR__ . '/ContactMessage.php';
require __DIR__ . '/ContactMailer.php';
require __DIR__ . '/SubmissionLimit.php';

const MAX_BODY_BYTES = 32768;

function respond(int $status, string $message, array $errors = []): never
{
    http_response_code($status);
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode([
            'ok' => $status === 200,
            'message' => $message,
            'errors' => (object)$errors,
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    header('Content-Type: text/html; charset=UTF-8');
    header("Content-Security-Policy: default-src 'self'; base-uri 'none'; frame-ancestors 'none'");
    ?>
    <!doctype html>
    <html lang="pt-BR">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="robots" content="noindex">
        <title>Contato | Sandra Barreto Podologia</title>
        <link rel="stylesheet" href="../../assets/css/home-system.css">
    </head>
    <body>
        <main class="wrap section-space flow">
            <h1 class="section-title">Contato</h1>
            <p><?= htmlspecialchars($message, ENT_QUOTES, 'UTF-8') ?></p>
            <?php foreach ($errors as $error): ?>
                <p><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></p>
            <?php endforeach ?>
            <p><a class="button" href="https://wa.me/5511952851860">Falar pelo WhatsApp</a></p>
            <p><a class="text-link" href="../../index.html#contato">Voltar ao contato</a></p>
        </main>
    </body>
    </html>
    <?php
    exit;
}

function checkRequest(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        respond(405, 'Use o formulário de contato para enviar sua mensagem.');
    }
    $type = explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0];
    if (strtolower(trim($type)) !== 'application/x-www-form-urlencoded') {
        respond(415, 'Formato de formulário inválido.');
    }
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_BODY_BYTES
        || strlen(file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1)) > MAX_BODY_BYTES) {
        respond(413, 'O formulário ultrapassou o tamanho máximo.');
    }
    $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    $origin = ($secure ? 'https://' : 'http://') . $_SERVER['HTTP_HOST'];
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site'
        || (isset($_SERVER['HTTP_ORIGIN']) && $_SERVER['HTTP_ORIGIN'] !== $origin)
        || (isset($_SERVER['HTTP_REFERER']) && !str_starts_with($_SERVER['HTTP_REFERER'], $origin . '/'))) {
        respond(403, 'Abra o formulário no site de Sandra Barreto.');
    }
    if (($_POST['website'] ?? '') !== '') {
        respond(422, 'Não foi possível validar o formulário.');
    }
}

$stage = 'validation';
try {
    checkRequest();
    $contact = new ContactMessage($_POST);
    $errors = $contact->errors();
    if ($errors) {
        respond(422, 'Revise os campos indicados.', $errors);
    }

    $stage = 'configuration';
    $mailer = new ContactMailer(
        getenv('SANDRA_CONTACT_TO') ?: '',
        getenv('SANDRA_CONTACT_FROM') ?: 'site@sandrabarreto.com.br'
    );
    $stage = 'rate-limit';
    $limit = new SubmissionLimit($_SERVER['REMOTE_ADDR'], $contact);
    $reservation = $limit->reserve();
    if ($reservation === Reservation::Duplicate) {
        respond(409, 'Esta mensagem já foi recebida ou está em processamento.');
    }
    if ($reservation === Reservation::Blocked) {
        header('Retry-After: ' . SubmissionLimit::WINDOW);
        respond(429, 'Limite de tentativas atingido. Tente novamente em dez minutos.');
    }

    $stage = 'mail';
    try {
        $mailer->send($contact);
    } catch (Throwable $error) {
        $limit->release();
        throw $error;
    }
    respond(200, 'Mensagem enviada. Aguarde a confirmação da Sandra para considerar o horário reservado.');
} catch (InvalidArgumentException $error) {
    respond(422, 'Confira o formato dos campos.');
} catch (Throwable $error) {
    error_log(sprintf('[sandra-contact] %s (%s, %s:%d)', $stage, get_class($error), basename($error->getFile()), $error->getLine()));
    respond(503, 'Não foi possível enviar o e-mail agora. Tente novamente ou fale pelo WhatsApp.');
}
