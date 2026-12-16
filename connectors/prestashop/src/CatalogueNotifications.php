<?php
namespace TotusCentralConnector;

final class CatalogueNotifications
{
    private const ENDPOINT = 'https://ltwfmhilbvpzqdgjhvjb.supabase.co/functions/v1/totus-catalogue-events';

    public static function parseCode(string $code, string $installation, int $shop): array
    {
        if (!preg_match('/^TCF1\.([a-f0-9-]{36})\.([a-f0-9]{64})\.([a-f0-9-]{36}):([1-9][0-9]*)$/D', trim($code), $matches)
            || !hash_equals($installation, $matches[3]) || (string)$shop !== $matches[4]) {
            throw new \InvalidArgumentException('El código no pertenece a esta instalación y tienda.');
        }
        return ['subscription' => $matches[1], 'secret' => $matches[2]];
    }

    public static function payload(array $binding, string $installation, int $shop, int $product, string $revision, int $time, int $mask = 0): string
    {
        return json_encode([
            'subscription' => $binding['subscription'], 'installation' => $installation,
            'shop' => $shop, 'product' => $product, 'revision' => $revision,
            'mask' => $product === 0 ? $mask : 0, 'timestamp' => $time,
        ], JSON_THROW_ON_ERROR);
    }

    public static function sendWithStatus(array $binding, string $body): array
    {
        $request = curl_init(self::ENDPOINT);
        curl_setopt_array($request, [
            CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body,
            CURLOPT_HTTPHEADER => [
                'Content-Type: application/json',
                'x-totus-signature: '.hash_hmac('sha256', $body, $binding['secret']),
            ],
            CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_CONNECTTIMEOUT_MS => 1000, CURLOPT_TIMEOUT_MS => 2500,
        ]);
        try {
            $ok = curl_exec($request) !== false;
            $code = (int)curl_getinfo($request, CURLINFO_HTTP_CODE);
            return ['ok' => $ok && $code === 202, 'http_code' => $code];
        } finally {
            curl_close($request);
        }
    }

    public static function send(array $binding, string $body): bool
    {
        return self::sendWithStatus($binding, $body)['ok'];
    }
}
