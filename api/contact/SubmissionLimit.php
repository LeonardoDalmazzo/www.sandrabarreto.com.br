<?php
declare(strict_types=1);

enum Reservation
{
    case Accepted;
    case Duplicate;
    case Blocked;
}

final readonly class SubmissionLimit
{
    public const WINDOW = 600;
    private const PER_IP = 5;
    private const TOTAL = 500;

    public function __construct(private string $ip, private ContactMessage $contact)
    {
    }

    public function reserve(): Reservation
    {
        return $this->update(false);
    }

    public function release(): void
    {
        // Uma falha de transporte permite repetir a mensagem, mas conta como tentativa.
        $this->update(true);
    }

    private function storagePath(): string
    {
        $temp = realpath(sys_get_temp_dir());
        $root = realpath($_SERVER['DOCUMENT_ROOT']);
        if (!$temp || !$root || $root === $temp || str_starts_with($temp, $root . DIRECTORY_SEPARATOR)) {
            throw new RuntimeException('Pasta temporária pública.');
        }
        $directory = $temp . DIRECTORY_SEPARATOR . 'sandra-contact-' . hash('sha256', __DIR__);
        $path = $directory . DIRECTORY_SEPARATOR . 'attempts.json';
        if ((!is_dir($directory) && !@mkdir($directory, 0700) && !is_dir($directory))
            || is_link($directory) || is_link($path)
            || (PHP_OS_FAMILY !== 'Windows' && (fileperms($directory) & 0077) !== 0)
            || (function_exists('posix_geteuid') && fileowner($directory) !== posix_geteuid())) {
            throw new RuntimeException('Pasta temporária indisponível.');
        }
        return $path;
    }

    private function update(bool $release): Reservation
    {
        $file = fopen($this->storagePath(), 'c+b');
        if (!$file || !flock($file, LOCK_EX)) {
            throw new RuntimeException('Não foi possível reservar o envio.');
        }
        try {
            $raw = stream_get_contents($file);
            $state = $raw === '' ? ['attempts' => []] : json_decode($raw, true, 8, JSON_THROW_ON_ERROR);
            $now = time();
            $attempts = array_values(array_filter(
                $state['attempts'],
                static fn(array $item) => $item['at'] > $now - self::WINDOW
            ));
            $key = $attempts ? $state['key'] : bin2hex(random_bytes(32));
            $ip = hash_hmac('sha256', $this->ip, $key);
            $message = hash_hmac('sha256', serialize($this->contact), $key);
            $match = array_search($message, array_column($attempts, 'message'), true);

            if ($release) {
                if ($match !== false) {
                    $attempts[$match]['message'] = null;
                }
            } elseif ($match !== false) {
                return Reservation::Duplicate;
            } elseif (count($attempts) >= self::TOTAL
                || count(array_filter($attempts, static fn(array $row) => $row['ip'] === $ip)) >= self::PER_IP) {
                return Reservation::Blocked;
            } else {
                $attempts[] = ['at' => $now, 'ip' => $ip, 'message' => $message];
            }

            $json = json_encode(['key' => $key, 'attempts' => $attempts], JSON_THROW_ON_ERROR);
            rewind($file);
            if (fwrite($file, $json) !== strlen($json) || !ftruncate($file, strlen($json)) || !fflush($file)) {
                throw new RuntimeException('Não foi possível registrar a tentativa.');
            }
            return Reservation::Accepted;
        } finally {
            fclose($file);
        }
    }
}
