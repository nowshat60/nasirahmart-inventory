<?php
$host = "localhost";
$db_name = "nasirahmart_db";
$username = "root";
$password = "";
$key = "your_secret_key_here"; // Secret key for JWT

$conn = new mysqli($host, $username, $password, $db_name);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>
