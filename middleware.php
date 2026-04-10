<?php
// api/middleware.php - JWT Verification Middleware

require_once 'jwt_helper.php';

function verify_auth()
{
    $headers = getallheaders();
    if (!isset($headers['Authorization'])) {
        http_response_code(401);
        echo json_encode(array("message" => "Access denied. No token provided."));
        exit();
    }

    $authHeader = $headers['Authorization'];
    $token = str_replace('Bearer ', '', $authHeader);

    if (!JWTHelper::is_jwt_valid($token)) {
        http_response_code(401);
        echo json_encode(array("message" => "Access denied. Invalid or expired token."));
        exit();
    }

    return JWTHelper::get_payload($token)->data;
}
?>
