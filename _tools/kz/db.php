<?php
/* База заявок в Казахстане для серверов сайтов. Каждый сайт видит только свой файл. */
declare(strict_types=1);
ini_set('display_errors','0'); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff');
function out(array $o, int $s = 200): never { http_response_code($s); $j = json_encode($o, JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE|JSON_PRESERVE_ZERO_FRACTION); if ($s === 200 && strlen($j) > 4000 && str_contains($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '', 'gzip')) { header('Content-Encoding: gzip'); $j = gzencode($j, 5); } echo $j; exit; }
$W = require __DIR__.'/sites.php';
$site = $_SERVER['HTTP_X_SITE'] ?? ''; if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || !isset($W[$site])) out(['error'=>'Не найдено'], 404);
$dir = getenv('ZAYAVKI_DATA') ?: dirname(__DIR__).'/zayavki-data'; if (!is_dir($dir)) @mkdir($dir, 0700, true);
$raw = (string)file_get_contents('php://input', false, null, 0, 8000001); if (strlen($raw) > 8000000) out(['error'=>'Слишком много данных'], 413);
$b = json_decode($raw, true); if (!is_array($b)) out(['error'=>'Неверный запрос'], 400);
$kf = "$dir/$site.key";
if (isset($b['reg'])) { // сервер сайта придумал ключ сам; перезваниваем ему и спрашиваем, его ли это ключ
  $t = (string)$b['reg']; if (!preg_match('/^[0-9a-f]{64}$/', $t)) out(['error'=>'Неверный ключ'], 400);
  $x = curl_init($W[$site].'/__kz/check'); curl_setopt_array($x, [CURLOPT_POST=>true, CURLOPT_POSTFIELDS=>json_encode(['h'=>hash('sha256', $t)]), CURLOPT_HTTPHEADER=>['Content-Type: application/json'], CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>10, CURLOPT_CONNECTTIMEOUT=>5]);
  $r = json_decode((string)curl_exec($x), true); curl_close($x);
  if (($r['mine'] ?? false) !== true) out(['error'=>'Ключ не подтверждён'], 403);
  file_put_contents($kf, hash('sha256', $t), LOCK_EX); chmod($kf, 0600); out(['ok'=>true]);
}
if (!is_file($kf) || !hash_equals((string)file_get_contents($kf), hash('sha256', (string)($_SERVER['HTTP_X_KEY'] ?? '')))) out(['error'=>'Нет доступа'], 401);
try {
  $f = "$dir/s-$site.sqlite"; $d = new SQLite3($f); @chmod($f, 0600); $d->enableExceptions(true); $d->busyTimeout(8000);
  $d->setAuthorizer(fn(int $a) => in_array($a, [SQLite3::ATTACH, SQLite3::DETACH], true) ? SQLite3::DENY : SQLite3::OK);
  $q = is_array($b['q'] ?? null) ? $b['q'] : []; if (!$q || count($q) > 500) out(['error'=>'Неверный запрос'], 400);
  $w = false; foreach ($q as $x) if (!preg_match('/^\s*(SELECT|WITH)\b/i', (string)($x['s'] ?? ''))) $w = true;
  if ($w) $d->exec('BEGIN IMMEDIATE'); $res = [];
  foreach ($q as $x) {
    $s = $d->prepare((string)$x['s']); foreach (array_values($x['a'] ?? []) as $i => $v) $s->bindValue($i+1, is_bool($v) ? (int)$v : $v, match (true) { $v === null => SQLITE3_NULL, is_int($v), is_bool($v) => SQLITE3_INTEGER, is_float($v) => SQLITE3_FLOAT, default => SQLITE3_TEXT });
    $r = $s->execute(); $rows = []; if ($r && $r->numColumns() > 0) while (($l = $r->fetchArray(SQLITE3_ASSOC)) !== false) $rows[] = $l;
    $res[] = ['r'=>$rows, 'c'=>preg_match('/^\s*(INSERT|UPDATE|DELETE|REPLACE|WITH)\b/i', $x['s']) ? $d->changes() : 0, 'i'=>$d->lastInsertRowID()]; if ($r) $r->finalize(); $s->close();
  }
  if ($w) $d->exec('COMMIT'); out(['res'=>$res]);
} catch (Throwable $e) { if (isset($d) && !empty($w)) { try { $d->exec('ROLLBACK'); } catch (Throwable) {} } out(['error'=>mb_substr($e->getMessage(), 0, 300)], 422); }
