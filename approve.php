<?php
// api/approve.php - Approval/Rejection Endpoint
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'db.php';
require_once 'middleware.php';

$user_data = verify_auth();

if (!$user_data->isAdmin) {
    http_response_code(403);
    echo json_encode(array("message" => "Forbidden. Admin access required."));
    exit();
}

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->item_type) && !empty($data->item_id) && !empty($data->action)) {
    $table = "";
    if ($data->item_type == 'notice')
        $table = "notices";
    elseif ($data->item_type == 'knowledge')
        $table = "knowledge_posts";
    elseif ($data->item_type == 'achievement')
        $table = "achievements";

    if ($table == "") {
        http_response_code(400);
        echo json_encode(array("message" => "Invalid item type."));
        exit();
    }

    $pdo->beginTransaction();
    try {
        $now = date('Y-m-d H:i:s');
        $status = ($data->action == 'approved') ? 'approved' : 'rejected';

        // Update item status
        $query = "UPDATE $table SET status = :status, approved_by = :approved_by, approval_date = :approval_date WHERE id = :id";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':status', $status);
        $stmt->bindParam(':approved_by', $user_data->user_id);
        $stmt->bindParam(':approval_date', $now);
        $stmt->bindParam(':id', $data->item_id);
        $stmt->execute();

        // Log to history
        $log_query = "INSERT INTO approvals_history (item_type, item_id, title, action, action_date, action_by, rejection_reason, rejection_comments) 
                      VALUES (:item_type, :item_id, :title, :action, :action_date, :action_by, :rejection_reason, :rejection_comments)";
        $log_stmt = $pdo->prepare($log_query);
        $log_stmt->bindParam(':item_type', $data->item_type);
        $log_stmt->bindParam(':item_id', $data->item_id);
        $log_stmt->bindParam(':title', $data->title);
        $log_stmt->bindParam(':action', $data->action);
        $log_stmt->bindParam(':action_date', $now);
        $log_stmt->bindParam(':action_by', $user_data->user_id);
        $reason = isset($data->reason) ? $data->reason : null;
        $comments = isset($data->comments) ? $data->comments : null;
        $log_stmt->bindParam(':rejection_reason', $reason);
        $log_stmt->bindParam(':rejection_comments', $comments);
        $log_stmt->execute();

        $pdo->commit();
        echo json_encode(array("message" => "Item " . $data->action . " successfully."));
    }
    catch (Exception $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(array("message" => "Approval failed: " . $e->getMessage()));
    }
}
else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data."));
}
?>
