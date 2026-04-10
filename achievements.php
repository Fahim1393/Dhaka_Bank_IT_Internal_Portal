<?php
// api/achievements.php - CRUD for Achievements
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'db.php';
require_once 'middleware.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    $status = isset($_GET['status']) ? $_GET['status'] : 'approved';
    $query = "SELECT * FROM achievements WHERE status = :status ORDER BY approval_date DESC, submitted_date DESC";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':status', $status);
    $stmt->execute();
    $achievements = $stmt->fetchAll();
    echo json_encode($achievements);
}

elseif ($method == 'POST') {
    $user_data = verify_auth();
    $data = json_decode(file_get_contents("php://input"));

    if (!empty($data->title) && !empty($data->description) && !empty($data->type)) {
        $query = "INSERT INTO achievements (title, description, type, image, submitted_by, submitted_date, status) 
                  VALUES (:title, :description, :type, :image, :submitted_by, :submitted_date, 'pending')";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':title', $data->title);
        $stmt->bindParam(':description', $data->description);
        $stmt->bindParam(':type', $data->type);
        $image = isset($data->image) ? $data->image : "";
        $stmt->bindParam(':image', $image);
        $stmt->bindParam(':submitted_by', $user_data->user_id);
        $now = date('Y-m-d H:i:s');
        $stmt->bindParam(':submitted_date', $now);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(array("message" => "Achievement submitted for approval."));
        }
        else {
            http_response_code(500);
            echo json_encode(array("message" => "Unable to submit achievement."));
        }
    }
    else {
        http_response_code(400);
        echo json_encode(array("message" => "Incomplete data."));
    }
}
?>
