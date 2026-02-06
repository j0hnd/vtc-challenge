<?php

namespace App\Service;

final class EmailFileWriter
{
    public function __construct(private string $projectDir) {}

    public function write(string $to, string $subject, string $body): string
    {
        $dir = $this->projectDir . '/var/emails';
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $safeTo = preg_replace('/[^a-z0-9_\-\.@]+/i', '_', $to);
        $ts = (new \DateTimeImmutable())->format('Ymd_His');
        $path = sprintf('%s/%s_%s.txt', $dir, $ts, $safeTo);

        file_put_contents($path, "TO: {$to}\nSUBJECT: {$subject}\n\n{$body}\n");

        return $path;
    }
}