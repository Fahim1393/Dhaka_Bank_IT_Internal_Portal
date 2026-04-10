<?php
// api/login.php - Login and JWT Generation
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'db.php';
require_once 'jwt_helper.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->user_id) && !empty($data->password)) {
    $query = "SELECT * FROM users WHERE user_id = :user_id LIMIT 0,1";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':user_id', $data->user_id);
    $stmt->execute();
    $user = $stmt->fetch();

    if ($user && password_verify($data->password, $user['password_hash'])) {
        $issuer_claim = "INTERNAL_PORTAL";
        $audience_claim = "DBL_EMPLOYEES";
        $issuedat_claim = time(); // issued at
        $notbefore_claim = $issuedat_claim;
        $expire_claim = $issuedat_claim + 3600; // expire in 1 hour
        $payload = array(
            "iss" => $issuer_claim,
            "aud" => $audience_claim,
            "iat" => $issuedat_claim,
            "nbf" => $notbefore_claim,
            "exp" => $expire_claim,
            "data" => array(
                "id" => $user['id'],
                "user_id" => $user['user_id'],
                "name" => $user['name'],
                "role" => $user['role'],
                "isAdmin" => $user['is_admin']
            )
        );

        $jwt = JWTHelper::generate_jwt($payload);

        http_response_code(200);
        echo json_encode(array(
            "message" => "Login successful",
            "token" => $jwt,
            "user" => $payload['data']
        ));
    }
    else {
        http_response_code(401);
        echo json_encode(array("message" => "Login failed. Invalid user ID or password."));
    }
}
else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete login details."));
}
?>
