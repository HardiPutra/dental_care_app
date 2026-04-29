<?php
require_once "config.php";

// Hanya izinkan metode POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        "status" => "error",
        "message" => "Metode tidak diizinkan"
    ]);
    exit();
}

// Ambil data JSON dari request
$data = json_decode(file_get_contents("php://input"), true);

// Validasi input
if (!isset($data['username']) || !isset($data['password'])) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Username dan password wajib diisi"
    ]);
    exit();
}

$username = $conn->real_escape_string($data['username']);
$password = $data['password'];

// Ambil data user dari database
$query = "SELECT id, username, password, role FROM users WHERE username = '$username' LIMIT 1";
$result = $conn->query($query);

if ($result && $result->num_rows > 0) {
    $user = $result->fetch_assoc();

    // Verifikasi password
    if (password_verify($password, $user['password'])) {
        echo json_encode([
            "status" => "success",
            "message" => "Login berhasil",
            "data" => [
                "id" => $user['id'],
                "username" => $user['username'],
                "role" => $user['role']
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Password salah"
        ]);
    }
} else {
    http_response_code(401);
    echo json_encode([
        "status" => "error",
        "message" => "Username tidak ditemukan"
    ]);
}

$conn->close();
?>