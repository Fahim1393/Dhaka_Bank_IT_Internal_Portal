<?php
// api/jwt_helper.php - Simple JWT Implementation

class JWTHelper
{
    private static $secret_key = "DBL_IT_SECRET_KEY_2026"; // Change this to a secure key

    public static function generate_jwt($payload)
    {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));

        $payload_json = json_encode($payload);
        $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload_json));

        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, self::$secret_key, true);
        $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

        return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
    }

    public static function is_jwt_valid($jwt)
    {
        $tokenParts = explode('.', $jwt);
        if (count($tokenParts) !== 3)
            return false;

        $header = base64_decode($tokenParts[0]);
        $payload = base64_decode($tokenParts[1]);
        $signature_provided = $tokenParts[2];

        // Check expiration
        $expiration = json_decode($payload)->exp;
        $is_token_expired = ($expiration - time()) < 0;

        // Build a signature based on the header and payload using the secret
        $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
        $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, self::$secret_key, true);
        $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

        return ($base64UrlSignature === $signature_provided) && !$is_token_expired;
    }

    public static function get_payload($jwt)
    {
        $tokenParts = explode('.', $jwt);
        return json_decode(base64_decode($tokenParts[1]));
    }
}
?>
