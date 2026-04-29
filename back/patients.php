<?php
require_once "config.php";

// Ambil metode request
$method = $_SERVER['REQUEST_METHOD'];

// Ambil ID jika ada
$id = isset($_GET['id']) ? intval($_GET['id']) : null;

// Ambil data JSON dari body
$data = json_decode(file_get_contents("php://input"), true);

switch ($method) {

    // 🔹 READ: Ambil semua data atau berdasarkan ID
    case 'GET':
        if ($id) {
            $query = "SELECT * FROM patients WHERE id = $id";
        } else {
            $query = "SELECT * FROM patients ORDER BY created_at DESC";
        }

        $result = $conn->query($query);
        $patients = [];

        while ($row = $result->fetch_assoc()) {
            $patients[] = $row;
        }

        echo json_encode([
            "status" => "success",
            "data" => $patients
        ]);
        break;

    // 🔹 CREATE: Tambah pasien baru
    case 'POST':
        if (
            !isset($data['nama']) ||
            !isset($data['tempat_lahir']) ||
            !isset($data['tanggal_lahir']) ||
            !isset($data['alamat']) ||
            !isset($data['no_hp']) ||
            !isset($data['diagnosa']) ||
            !isset($data['therapi'])
        ) {
            http_response_code(400);
            echo json_encode([
                "status" => "error",
                "message" => "Semua field wajib diisi"
            ]);
            exit();
        }

        $nama = $conn->real_escape_string($data['nama']);
        $tempat_lahir = $conn->real_escape_string($data['tempat_lahir']);
        $tanggal_lahir = $data['tanggal_lahir'];
        $alamat = $conn->real_escape_string($data['alamat']);
        $no_hp = $conn->real_escape_string($data['no_hp']);
        $diagnosa = $conn->real_escape_string($data['diagnosa']);
        $therapi = $conn->real_escape_string($data['therapi']);

        $query = "INSERT INTO patients 
                  (nama, tempat_lahir, tanggal_lahir, alamat, no_hp, diagnosa, therapi)
                  VALUES 
                  ('$nama', '$tempat_lahir', '$tanggal_lahir', '$alamat', '$no_hp', '$diagnosa', '$therapi')";

        if ($conn->query($query)) {
            echo json_encode([
                "status" => "success",
                "message" => "Data pasien berhasil ditambahkan"
            ]);
        } else {
            http_response_code(500);
            echo json_encode([
                "status" => "error",
                "message" => "Gagal menambahkan data"
            ]);
        }
        break;

    // 🔹 UPDATE: Ubah data pasien
    case 'PUT':
        if (!$id) {
            http_response_code(400);
            echo json_encode([
                "status" => "error",
                "message" => "ID pasien diperlukan"
            ]);
            exit();
        }
        
        $data = json_decode(file_get_contents("php://input"), true);

        $nama = $conn->real_escape_string($data['nama']);
        $tempat_lahir = $conn->real_escape_string($data['tempat_lahir']);
        $tanggal_lahir = $data['tanggal_lahir'];
        $alamat = $conn->real_escape_string($data['alamat']);
        $no_hp = $conn->real_escape_string($data['no_hp']);
        $diagnosa = $conn->real_escape_string($data['diagnosa']);
        $therapi = $conn->real_escape_string($data['therapi']);

        $query = "UPDATE patients SET
                    nama='$nama',
                    tempat_lahir='$tempat_lahir',
                    tanggal_lahir='$tanggal_lahir',
                    alamat='$alamat',
                    no_hp='$no_hp',
                    diagnosa='$diagnosa',
                    therapi='$therapi'
                  WHERE id=$id";

        if ($conn->query($query)) {
            echo json_encode([
                "status" => "success",
                "message" => "Data pasien berhasil diperbarui"
            ]);
        } else {
            http_response_code(500);
            echo json_encode([
                "status" => "error",
                "message" => "Gagal memperbarui data"
            ]);
        }
        break;

    // 🔹 DELETE: Hapus data pasien
    case 'DELETE':
        if (!$id) {
            http_response_code(400);
            echo json_encode([
                "status" => "error",
                "message" => "ID pasien diperlukan"
            ]);
            exit();
        }

        $query = "DELETE FROM patients WHERE id = $id";

        if ($conn->query($query)) {
            echo json_encode([
                "status" => "success",
                "message" => "Data pasien berhasil dihapus"
            ]);
        } else {
            http_response_code(500);
            echo json_encode([
                "status" => "error",
                "message" => "Gagal menghapus data"
            ]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode([
            "status" => "error",
            "message" => "Metode tidak diizinkan"
        ]);
        break;
}

$conn->close();
?>