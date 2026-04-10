<?php
// api/knowledge.php - CRUD for Knowledge Posts
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'db.php';
require_once 'middleware.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    $status = isset($_GET['status']) ? $_GET['status'] : 'approved';
    $query = "SELECT * FROM knowledge_posts WHERE status = :status ORDER BY approval_date DESC, submitted_date DESC";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':status', $status);
    $stmt->execute();
    $posts = $stmt->fetchAll();
    echo json_encode($posts);
}

elseif ($method == 'POST') {
    $user_data = verify_auth();
    $data = json_decode(file_get_contents("php://input"));

    if (!empty($data->title) && !empty($data->content) && !empty($data->category)) {
        $query = "INSERT INTO knowledge_posts (title, content, category, submitted_by, submitted_date, visibility, allow_comments, allow_likes, status) 
                  VALUES (:title, :content, :category, :submitted_by, :submitted_date, :visibility, :allow_comments, :allow_likes, 'pending')";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':title', $data->title);
        $stmt->bindParam(':content', $data->content);
        $stmt->bindParam(':category', $data->category);
        $stmt->bindParam(':submitted_by', $user_data->user_id);
        $now = date('Y-m-d H:i:s');
        $stmt->bindParam(':submitted_date', $now);
        $visibility = isset($data->visibility) ? $data->visibility : 'public';
        $allow_comments = isset($data->allowComments) ? $data->allowComments : true;
        $allow_likes = isset($data->allowLikes) ? $data->allowLikes : true;
        $stmt->bindParam(':visibility', $visibility);
        $stmt->bindParam(':allow_comments', $allow_comments, PDO::PARAM_BOOL);
        $stmt->bindParam(':allow_likes', $allow_likes, PDO::PARAM_BOOL);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(array("message" => "Knowledge post submitted for approval."));
        }
        else {
            http_response_code(500);
            echo json_encode(array("message" => "Unable to submit post."));
        }
    }
    else {
        http_response_code(400);
        echo json_encode(array("message" => "Incomplete data."));
    }
}
?>
