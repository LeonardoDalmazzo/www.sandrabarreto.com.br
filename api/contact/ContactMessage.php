<?php
declare(strict_types=1);

final readonly class ContactMessage
{
    public string $name;
    public string $email;
    public string $phone;
    public string $message;

    public function __construct(array $form)
    {
        $this->name = self::field($form, 'nome');
        $this->email = self::field($form, 'email');
        $this->phone = self::field($form, 'telefone');
        $this->message = str_replace(["\r\n", "\r"], "\n", self::field($form, 'mensagem'));
    }

    private static function field(array $form, string $key): string
    {
        $value = $form[$key] ?? '';
        if (!is_string($value) || !preg_match('//u', $value)) {
            throw new InvalidArgumentException('Formato de campo inválido.');
        }
        return trim($value, ' ');
    }

    public function errors(): array
    {
        $errors = [];
        if (!preg_match('/\A[^\p{Cc}]{2,100}\z/u', $this->name) || !preg_match('/\p{L}/u', $this->name)) {
            $errors['nome'] = 'Informe um nome de 2 a 100 caracteres.';
        }
        if (strlen($this->email) > 254 || !filter_var($this->email, FILTER_VALIDATE_EMAIL)
            || preg_match('/[\r\n]/', $this->email)) {
            $errors['email'] = 'Informe um e-mail válido.';
        }
        if ($this->phone !== '' && (strlen($this->phone) > 20
            || !preg_match('/\A\+?[0-9 ().-]+\z/', $this->phone)
            || !preg_match('/\A(?:55)?\d{10,11}\z/', preg_replace('/\D/', '', $this->phone)))) {
            $errors['telefone'] = 'Informe o telefone com DDD ou deixe em branco.';
        }
        if (!preg_match('/\A.{10,2000}\z/su', trim($this->message))
            || !preg_match('/\S/u', $this->message)
            || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $this->message)) {
            $errors['mensagem'] = 'Escreva uma mensagem de 10 a 2.000 caracteres.';
        }
        return $errors;
    }
}
