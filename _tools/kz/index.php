<?php
/* Приём заявок. Имена и телефоны хранятся здесь (Казахстан), меню и фото остаются на Cloudflare. */
declare(strict_types=1);
error_reporting(E_ALL); ini_set('display_errors','0');
$SITES = [
  'petro-povar' => ['name'=>'PETRO.POVAR','worker'=>'https://petropovar-api.tamerlankajrolla2.workers.dev',
    'origins'=>['https://petro-povar.github.io']],
];
const ST = ['new','confirmed','done','cancelled'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$path = trim(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/', '/');
$path = preg_replace('~^index\.php/?~', '', $path);
$m = $_SERVER['REQUEST_METHOD'] ?? 'GET';
header('X-Content-Type-Options: nosniff'); header('Cache-Control: no-store'); header('Referrer-Policy: no-referrer');
[$site, $rest] = array_pad(explode('/', $path, 2), 2, '');
$cfg = $SITES[$site] ?? null;
$self = 'https://'.($_SERVER['HTTP_HOST'] ?? '');
if ($cfg && ($origin === $self || in_array($origin, $cfg['origins'], true))) {
  header('Access-Control-Allow-Origin: '.$origin); header('Vary: Origin');
  header('Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Auth'); header('Access-Control-Max-Age: 86400');
}
if ($m === 'OPTIONS') { http_response_code(204); exit; }
function out(array $o, int $s = 200): never { http_response_code($s); header('Content-Type: application/json; charset=utf-8'); echo json_encode($o, JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE); exit; }
function one(PDOStatement $q) { $a = $q->fetchAll(); return $a[0] ?? false; } // дочитываем до конца, чтобы не держать базу
function clip($v, int $n): string { return is_scalar($v) ? mb_substr(trim((string)$v), 0, $n) : ''; }
function now(): int { return (int)round(microtime(true)*1000); }
function dataDir(): string {
  $d = getenv('ZAYAVKI_DATA') ?: dirname(__DIR__).'/zayavki-data';
  if (!is_dir($d) && !@mkdir($d, 0700, true)) out(['error'=>'Нет доступа к папке данных'], 500);
  return $d;
}
function secret(): string { $f = dataDir().'/salt'; if (!is_file($f)) { file_put_contents($f, bin2hex(random_bytes(32)), LOCK_EX); chmod($f, 0600); } return (string)file_get_contents($f); }
function db(string $site): PDO {
  static $c = null; if ($c) return $c;
  $f = dataDir()."/$site.sqlite"; $c = new PDO('sqlite:'.$f, null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
  $c->exec('PRAGMA busy_timeout=5000');
  $c->exec("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, created INTEGER NOT NULL, kind TEXT, status TEXT DEFAULT 'new', name TEXT, phone TEXT, data TEXT, total INTEGER DEFAULT 0, ip TEXT, consent TEXT)");
  $c->exec('CREATE TABLE IF NOT EXISTS toks (h TEXT PRIMARY KEY, until INTEGER)');
  // номера начинаются с 1001, чтобы не путать со старыми заказами на Cloudflare
  if (!one($c->query("SELECT 1 FROM sqlite_sequence WHERE name='orders'"))) $c->exec("INSERT INTO sqlite_sequence(name,seq) VALUES('orders',1000)");
  @chmod($f, 0600); return $c;
}
function http(string $u, array $h = []): array {
  $x = curl_init($u); curl_setopt_array($x, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>6, CURLOPT_CONNECTTIMEOUT=>4, CURLOPT_HTTPHEADER=>$h]);
  $b = curl_exec($x); $s = (int)curl_getinfo($x, CURLINFO_RESPONSE_CODE); curl_close($x); return [$s, is_string($b) ? $b : ''];
}
/* Одноразовый код: Cloudflare перезванивает сюда и проверяет, что запрос правда от этого сервера. */
function once(): string { foreach (glob(dataDir().'/once-*') ?: [] as $f) if (filemtime($f) < time()-120) @unlink($f); $n = bin2hex(random_bytes(20)); touch(dataDir().'/once-'.$n); return $n; }
function call(PDO $d, array $cfg, string $path, array $b, int $t = 12): array {
  $x = curl_init($cfg['worker'].$path); $b['code'] = once();
  curl_setopt_array($x, [CURLOPT_POST=>true, CURLOPT_POSTFIELDS=>json_encode($b), CURLOPT_HTTPHEADER=>['Content-Type: application/json'], CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>$t, CURLOPT_CONNECTTIMEOUT=>4]);
  $r = curl_exec($x); $s = (int)curl_getinfo($x, CURLINFO_RESPONSE_CODE); curl_close($x); return [$s, json_decode(is_string($r) ? $r : '', true)];
}
/* Перенос старых заказов: работает, только пока в папке данных лежит файл <сайт>.import */
function import(PDO $d, array $cfg, string $site): never {
  $f = dataDir()."/$site.import"; if (!is_file($f)) out(['error'=>'Не найдено'], 404);
  [$s, $j] = call($d, $cfg, '/api/kz-export', [], 25); if ($s !== 200 || !is_array($j['orders'] ?? null)) out(['error'=>'Старая база не ответила', 'status'=>$s], 502);
  $d->exec('BEGIN IMMEDIATE'); $q = $d->prepare('INSERT OR IGNORE INTO orders(id,created,kind,status,name,phone,data,total,ip) VALUES(?,?,?,?,?,?,?,?,?)'); $n = 0;
  foreach ($j['orders'] as $o) { $q->execute([(int)$o['id'], (int)$o['created'], $o['kind'], $o['status'], $o['name'], $o['phone'], $o['data'], (int)$o['total'], $o['ip']]); $n += $q->rowCount(); }
  $d->exec('COMMIT'); $same = 0; $c = $d->prepare('SELECT created,kind,status,name,phone,data,total FROM orders WHERE id=?');
  foreach ($j['orders'] as $o) { $c->execute([(int)$o['id']]); $r = one($c); if ($r && (int)$r['created'] === (int)$o['created'] && $r['name'] === $o['name'] && $r['phone'] === $o['phone'] && $r['data'] === $o['data'] && (int)$r['total'] === (int)$o['total'] && $r['status'] === $o['status']) $same++; }
  if ($same === count($j['orders'])) @unlink($f);
  out(['ok'=>$same === count($j['orders']), 'old'=>count($j['orders']), 'added'=>$n, 'same'=>$same]);
}
function content(string $site, array $cfg): ?array {
  $f = dataDir()."/$site-menu.json";
  if (!is_file($f) || filemtime($f) < time()-120) { [$s,$b] = http($cfg['worker'].'/api/content'); if ($s === 200) file_put_contents($f, $b, LOCK_EX); }
  $j = is_file($f) ? json_decode((string)file_get_contents($f), true) : null; return $j['content'] ?? null;
}
function slots(PDO $d, int $skip = 0): array {
  $o = []; foreach ($d->query("SELECT data FROM orders WHERE status IN ('new','confirmed') ORDER BY id DESC LIMIT 500") as $r) { $x = json_decode($r['data'], true) ?: []; if (!empty($x['date']) && !empty($x['time'])) $o[] = $x['date'].' '.$x['time']; }
  return $o;
}
function busy(PDO $d): array {
  $from = gmdate('Y-m-d', time()-86400);
  return array_values(array_unique(array_filter(slots($d), fn($x) => is_string($x) && substr($x,0,10) >= $from)));
}
/* Вход общий с админкой сайта: пропуск проверяет сам Cloudflare (401 = чужой, 404 = свой). */
function authed(PDO $d, array $cfg): bool {
  $t = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? $_SERVER['HTTP_X_AUTH'] ?? '';
  if (!preg_match('/^Bearer\s+([\w.\-]{20,300})$/', $t, $x)) return false;
  $h = hash_hmac('sha256', $x[1], secret()); $q = $d->prepare('SELECT 1 FROM toks WHERE h=? AND until>?'); $q->execute([$h, time()]);
  if (one($q)) return true;
  [$s,$b] = http($cfg['worker'].'/api/admin/ping', ['Authorization: Bearer '.$x[1]]);
  if ($s !== 404 || !isset(json_decode($b, true)['error'])) return false;
  $d->prepare('DELETE FROM toks WHERE until<?')->execute([time()]);
  $d->prepare('INSERT OR REPLACE INTO toks(h,until) VALUES(?,?)')->execute([$h, time()+600]); return true;
}
try {
  if ($path === '') out(['ok'=>true]);
  if (!$cfg) out(['error'=>'Не найдено'], 404);
  if ($m !== 'GET' && $origin !== '' && $origin !== $self && !in_array($origin, $cfg['origins'], true)) out(['error'=>'Чужой сайт'], 403);
  $d = db($site);
  $raw = $m === 'GET' ? '' : (string)file_get_contents('php://input', false, null, 0, 200001);
  if (strlen($raw) > 200000) out(['error'=>'Слишком много данных'], 413);
  $o = json_decode($raw, true); if (!is_array($o)) $o = [];
  if ($rest === 'api/busy' && $m === 'GET') out(['busy'=>busy($d)]);
  if ($rest === 'api/order' && $m === 'POST') {
    if (!empty($o['website'])) out(['id'=>0]);
    $kind = ($o['kind'] ?? '') === 'request' ? 'request' : 'order';
    $name = clip($o['name'] ?? '', 80); $phone = preg_replace('/\D/', '', clip($o['phone'] ?? '', 40));
    if ($name === '') out(['error'=>'Укажите имя'], 400);
    if (strlen($phone) < 10 || strlen($phone) > 12) out(['error'=>'Проверьте номер телефона'], 400);
    $c = $o['consent'] ?? null;
    if (!is_array($c) || empty($c['t']) || empty($c['v'])) out(['error'=>'Поставьте галочку согласия на обработку данных'], 400);
    $ip = substr(hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', secret()), 0, 16);
    $q = $d->prepare('SELECT COUNT(*) n FROM orders WHERE ip=? AND created>?'); $q->execute([$ip, now()-600000]);
    if ((int)one($q)['n'] >= 6) out(['error'=>'Слишком много заявок подряд. Напишите шефу в WhatsApp.'], 429);
    $x = ['format'=>clip($o['format']??'',40),'occasion'=>clip($o['occasion']??'',60),'date'=>clip($o['date']??'',10),'time'=>clip($o['time']??'',5),'address'=>clip($o['address']??'',200),'guests'=>clip($o['guests']??'',6),'comment'=>clip($o['comment']??'',1000),'items'=>[]];
    $total = 0;
    if ($kind === 'order') {
      $menu = content($site, $cfg); $map = []; foreach (array_merge($menu['dishes'] ?? [], $menu['sets'] ?? []) as $i) if (isset($i['id'])) $map[(string)$i['id']] = $i;
      foreach (array_slice(is_array($o['items'] ?? null) ? $o['items'] : [], 0, 80) as $i) {
        if (!is_array($i)) continue; $qty = max(1, min(99, (int)($i['qty'] ?? 1))); $r = $map[clip($i['id'] ?? '', 40)] ?? null;
        $price = $r ? (int)($r['price'] ?? 0) : max(0, min(100000000, (int)($i['price'] ?? 0)));
        $x['items'][] = ['id'=>clip($i['id']??'',20),'name'=>$r ? $r['name'] : clip($i['name']??'',100),'price'=>$price,'qty'=>$qty]; $total += $price*$qty;
      }
      if (!$x['items']) out(['error'=>'Заказ пустой'], 400);
    }
    $taken = $x['date'] !== '' && $x['time'] !== '' ? busy($d) : [];
    $d->exec('BEGIN IMMEDIATE');
    if ($taken && in_array($x['date'].' '.$x['time'], array_merge($taken, slots($d)), true)) { $d->exec('ROLLBACK'); out(['error'=>'Это время уже занято — выберите другое'], 409); }
    $d->prepare('INSERT INTO orders(created,kind,status,name,phone,data,total,ip,consent) VALUES(?,?,?,?,?,?,?,?,?)')->execute([now(),$kind,'new',$name,$phone,json_encode($x,JSON_UNESCAPED_UNICODE),$total,$ip,json_encode(['t'=>clip($c['t'],40),'v'=>clip($c['v'],40)])]);
    $id = (int)$d->lastInsertId(); $d->exec('COMMIT');
    // уведомление шефу: только номер заявки, без имени и телефона
    http_response_code(200); header('Content-Type: application/json; charset=utf-8'); echo json_encode(['id'=>$id]);
    if (function_exists('fastcgi_finish_request')) fastcgi_finish_request(); elseif (function_exists('litespeed_finish_request')) litespeed_finish_request();
    try { [$s, $j] = call($d, $cfg, '/api/kz-notify', ['id'=>$id, 'kind'=>$kind]); if ($s !== 200) error_log("zayavki: уведомление $site $id: $s ".json_encode($j, JSON_UNESCAPED_UNICODE)); } catch (Throwable $e) { error_log('zayavki: '.$e->getMessage()); }
    exit;
  }
  if ($rest === 'api/once' && $m === 'POST') { $k = clip($o['code'] ?? '', 60); $f = dataDir().'/once-'.$k; out(['ok'=>(bool)preg_match('/^[0-9a-f]{40}$/', $k) && is_file($f) && filemtime($f) > time()-60 && @unlink($f)]); }
  if ($rest === 'api/import' && $m === 'POST') import($d, $cfg, $site);
  if (str_starts_with($rest, 'api/admin/orders')) {
    if (!authed($d, $cfg)) out(['error'=>'Войдите заново'], 401);
    if ($rest === 'api/admin/orders' && $m === 'GET') {
      $s = $_GET['status'] ?? ''; $lim = max(1, min(500, (int)($_GET['limit'] ?? 200))); $f = in_array($s, ST, true);
      $q = $d->prepare('SELECT id,created,kind,status,name,phone,data,total FROM orders'.($f ? ' WHERE status=?' : '').' ORDER BY id DESC LIMIT '.$lim); $q->execute($f ? [$s] : []);
      $l = array_map(function($r){ $r['data'] = json_decode($r['data'], true); return $r; }, $q->fetchAll());
      $n = []; foreach ($d->query('SELECT status, COUNT(*) n FROM orders GROUP BY status') as $r) $n[$r['status']] = (int)$r['n'];
      out(['orders'=>$l, 'counts'=>(object)$n]);
    }
    if (preg_match('~^api/admin/orders/(\d+)$~', $rest, $k)) {
      if ($m === 'PATCH') { if (!in_array($o['status'] ?? '', ST, true)) out(['error'=>'Неизвестный статус'], 400); $d->prepare('UPDATE orders SET status=? WHERE id=?')->execute([$o['status'], $k[1]]); out(['ok'=>true]); }
      if ($m === 'DELETE') { $d->prepare('DELETE FROM orders WHERE id=?')->execute([$k[1]]); out(['ok'=>true]); }
    }
    if ($m === 'PUT' && preg_match('~^api/admin/orders/(\d+)/items$~', $rest, $k)) {
      $q = $d->prepare('SELECT data FROM orders WHERE id=?'); $q->execute([$k[1]]); $r = one($q); if (!$r) out(['error'=>'Заказ не найден'], 404);
      $it = []; $total = 0; foreach (array_slice(is_array($o['items'] ?? null) ? $o['items'] : [], 0, 150) as $i) { $n = clip($i['name'] ?? '', 100); if ($n === '') continue; $qty = max(1, min(999, (int)($i['qty'] ?? 1))); $p = max(0, min(100000000, (int)($i['price'] ?? 0))); $it[] = ['id'=>clip($i['id']??'',20),'name'=>$n,'price'=>$p,'qty'=>$qty]; $total += $p*$qty; }
      $x = json_decode($r['data'], true) ?: []; $x['items'] = $it; $x['edited'] = now();
      $d->prepare('UPDATE orders SET data=?, total=? WHERE id=?')->execute([json_encode($x,JSON_UNESCAPED_UNICODE), $total, $k[1]]); out(['ok'=>true,'items'=>$it,'total'=>$total]);
    }
  }
  out(['error'=>'Не найдено'], 404);
} catch (Throwable $e) { error_log('zayavki: '.$e->getMessage()); out(['error'=>'Ошибка сервера, напишите в WhatsApp'], 500); }
