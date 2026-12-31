<?php
/* Документы CRM в Казахстане. Доступ только у сервера сайта, по его ключу; из браузера файл не открыть. */
declare(strict_types=1);
ini_set('display_errors', '0'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff'); header('X-Robots-Tag: noindex');
function out(array $o, int $s = 200): never { http_response_code($s); header('Content-Type: application/json; charset=utf-8'); echo json_encode($o, JSON_UNESCAPED_UNICODE); exit; }
$site = $_SERVER['HTTP_X_SITE'] ?? ''; $W = require __DIR__.'/sites.php'; if (!isset($W[$site])) out(['error'=>'Не найдено'], 404);
$dir = getenv('ZAYAVKI_DATA') ?: dirname(__DIR__).'/zayavki-data'; $kf = "$dir/$site.key";
if (!is_file($kf) || !hash_equals(trim((string)file_get_contents($kf)), hash('sha256', (string)($_SERVER['HTTP_X_KEY'] ?? '')))) out(['error'=>'Нет доступа'], 401);
$k = (string)($_GET['k'] ?? ''); if (!preg_match('/^doc\/([0-9a-f-]{36}\.(pdf|jpg|png|docx?|xlsx?)|sg-[0-9a-f]{12}-[a-z0-9]\.p7s)$/D', $k)) out(['error'=>'Неверное имя'], 400);
$fd = "$dir/f-$site"; $f = $fd.'/'.substr($k, 4); $m = $_SERVER['REQUEST_METHOD'] ?? '';
if ($m === 'PUT') {
  if (!is_dir($fd) && !mkdir($fd, 0700, true) && !is_dir($fd)) out(['error'=>'Нет папки'], 500);
  $t = "$f.".bin2hex(random_bytes(4)).'.tmp'; $i = fopen('php://input', 'rb'); $o = fopen($t, 'xb'); if (!$i || !$o) out(['error'=>'Не записать'], 500);
  $n = stream_copy_to_stream($i, $o, 30000001); fclose($i); $ok = fclose($o); chmod($t, 0600); $h = hash_file('sha256', $t);
  if (!$ok || !$n || $n > 30000000 || !hash_equals($h, (string)($_SERVER['HTTP_X_SHA256'] ?? ''))) { unlink($t); out(['error'=>'Файл дошёл не полностью', 'n'=>$n], 422); }
  if (!rename($t, $f)) { unlink($t); out(['error'=>'Не записать'], 500); } out(['ok'=>true, 'n'=>$n, 'h'=>$h]);
}
if ($m === 'DELETE') { if (is_file($f) && !unlink($f)) out(['error'=>'Не удалить'], 500); out(['ok'=>true]); }
if ($m !== 'GET') out(['error'=>'Метод'], 405);
if (!is_file($f)) out(['error'=>'Нет файла'], 404);
if (isset($_GET['stat'])) out(['n'=>filesize($f), 'h'=>hash_file('sha256', $f)]);
header('Content-Type: application/octet-stream'); header('Content-Length: '.filesize($f)); while (ob_get_level()) ob_end_clean(); readfile($f);
