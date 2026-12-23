<?php
declare(strict_types=1);

final readonly class ContactMailer
{
    public function __construct(private string $recipient, private string $sender)
    {
        foreach ([$recipient, $sender] as $address) {
            if (!filter_var($address, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $address)) {
                throw new RuntimeException('Endereço de atendimento não configurado.');
            }
        }
    }

    public function send(ContactMessage $contact): void
    {
        $fields = ['Nome' => $contact->name, 'E-mail' => $contact->email];
        if ($contact->phone !== '') {
            $fields['Telefone'] = $contact->phone;
        }
        $fields['Mensagem'] = $contact->message;

        $text = '';
        $html = '<h1>Contato pelo site de Sandra Barreto</h1>';
        foreach ($fields as $label => $value) {
            $text .= "$label: $value\n\n";
            $html .= "<p><strong>$label</strong><br>" . nl2br(htmlspecialchars($value, ENT_QUOTES, 'UTF-8')) . '</p>';
        }

        $boundary = 'sb-' . bin2hex(random_bytes(16));
        $headers = [
            'From' => "Sandra Barreto Podologia <{$this->sender}>",
            'Reply-To' => $contact->email,
            'MIME-Version' => '1.0',
            'Content-Type' => "multipart/alternative; boundary=\"$boundary\"",
        ];
        $body = '';
        foreach (['plain' => $text, 'html' => $html] as $type => $content) {
            $body .= "--$boundary\r\nContent-Type: text/$type; charset=UTF-8\r\n"
                . "Content-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($content));
        }
        $body .= "--$boundary--\r\n";
        $subject = '[Sandra Barreto] Novo contato pelo site';
        if (!function_exists('mail') || !@mail($this->recipient, $subject, $body, $headers)) {
            throw new RuntimeException('Transporte de e-mail indisponível.');
        }
    }
}
