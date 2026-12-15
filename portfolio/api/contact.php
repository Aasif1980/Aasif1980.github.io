<?php

require_once __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function characterLength(string $value): int
{
    $length = preg_match_all('/./us', $value, $matches);
    return $length === false ? 0 : $length;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['error' => 'Use POST to send a message.']);
}

$contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($contentType !== 'application/json') {
    respond(415, ['error' => 'Send the form as JSON.']);
}

$rawBody = file_get_contents('php://input');
if ($rawBody === false || strlen($rawBody) > 10000) {
    respond(413, ['error' => 'The submitted message is too large.']);
}

$input = json_decode($rawBody, true);
if (!is_array($input) || json_last_error() !== JSON_ERROR_NONE) {
    respond(400, ['error' => 'The submitted form could not be read.']);
}

foreach (['name', 'email', 'message'] as $requiredField) {
    if (!isset($input[$requiredField]) || !is_string($input[$requiredField])) {
        respond(422, ['error' => 'Please complete your name, email, and message.']);
    }
}

$name = trim($input['name']);
$email = trim($input['email']);
$message = trim($input['message']);
$consent = ($input['consent'] ?? false) === true;
$honeypot = trim(is_string($input['website'] ?? null) ? $input['website'] : '');

if ($honeypot !== '') {
    respond(400, ['error' => 'The message could not be accepted.']);
}
if (characterLength($name) < 2 || characterLength($name) > 80) {
    respond(422, ['error' => 'Name must be between 2 and 80 characters.']);
}
if (strlen($email) > 254 || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    respond(422, ['error' => 'Enter a valid email address.']);
}
if (characterLength($message) < 10 || characterLength($message) > 2000) {
    respond(422, ['error' => 'Message must be between 10 and 2,000 characters.']);
}
if (!$consent) {
    respond(422, ['error' => 'Please agree to the contact data notice before sending.']);
}

try {
    $database = portfolioDatabase();
    $statement = $database->prepare(
        'INSERT INTO contact_messages (name, email, message) VALUES (:name, :email, :message)'
    );
    $statement->execute([
        ':name' => $name,
        ':email' => $email,
        ':message' => $message,
    ]);
} catch (PDOException $error) {
    error_log('Portfolio contact submission failed: ' . $error->getMessage());
    respond(500, ['error' => 'Message could not be saved. Please contact Aasif on WhatsApp instead.']);
}

respond(201, ['message' => 'Message received. Thanks for getting in touch.']);
