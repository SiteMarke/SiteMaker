<?php
/* Прямой приём заявок: с сайта сразу в базу в Казахстане, мимо Cloudflare. /lead.php/<сервер> */
declare(strict_types=1);
ini_set('display_errors','0'); header('Access-Control-Allow-Origin: *'); header('Access-Control-Allow-Methods: POST, OPTIONS'); header('Access-Control-Allow-Headers: Content-Type'); header('Access-Control-Max-Age: 86400'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
function out(array $o, int $s = 200): never { http_response_code($s); header('Content-Type: application/json; charset=utf-8'); echo json_encode($o, JSON_UNESCAPED_UNICODE); exit; }
$S = fn($v, int $n): string => mb_substr(trim(preg_replace('/[\x00-\x08\x0b\x0c\x0e-\x1f]/', '', is_scalar($v) ? mb_scrub((string)$v) : '') ?? ''), 0, $n);
$in = fn($v, array $a, string $d): string => in_array($v, $a, true) ? $v : $d;
$ID = fn($v): string => is_string($v) && preg_match('/^[A-Za-z0-9_-]{1,60}$/D', $v) ? $v : '';
$K = ['pick','sell','view','call','mort'];
$std = fn(string $t) => fn(array $b, string $ph) => ["INSERT INTO $t(ts,kind,name,phone,msg,obj,st,note) VALUES(?,?,?,?,?,?,?,?)", [$in($b['kind'] ?? '', $K, 'call'), $S($b['name'] ?? '', 80), $ph, $S($b['msg'] ?? '', 1500), $ID($b['obj'] ?? ''), 'new', '']];
// адвокаты и TV Zona: номер заявки буквами; агентства Лилия и Золотой Квадрат: номер по порядку. Третий элемент true: время уже внутри
$law = fn(string $t) => function (array $b, string $ph) use ($S, $t) { $n = $S($b['name'] ?? '', 120); if ($n === '') out(['error'=>'name_phone'], 400); $ts = (int)round(microtime(true)*1000); $id = base_convert((string)$ts, 10, 36).bin2hex(random_bytes(3));
  return ["INSERT INTO $t (id,created,name,phone,topic,lawyer,message,source,status,note,next,updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", [$id, $ts, $n, $ph, $S($b['topic'] ?? '', 300), $S($b['lawyer'] ?? '', 80), $S($b['message'] ?? '', 3000), $S($b['source'] ?? '', 200), 'new', '', '', $ts], $id]; };
$est = fn(string $t, array $kinds) => function (array $b, string $ph) use ($S, $in, $t, $kinds) { $ts = (int)round(microtime(true)*1000); $o = is_numeric($b['object_id'] ?? null) ? max(0, min(9000000000000, (int)round((float)$b['object_id']))) : 0;
  return ["INSERT INTO $t (created_at,updated_at,stage,name,phone,kind,object_id,object_title,budget,comment,source,log) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", [$ts, $ts, 'new', $S($b['name'] ?? '', 80), $ph, $in($b['kind'] ?? '', $kinds, 'consult'), $o, $S($b['object_title'] ?? '', 160), $S($b['budget'] ?? '', 80), $S($b['comment'] ?? '', 1000), $S($b['source'] ?? '', 40) ?: 'site', json_encode([['ts'=>$ts, 't'=>'Заявка с сайта']], JSON_UNESCAPED_UNICODE)], 0]; };
$R = [
  'asyl-api'=>$law('asyl_leads'), 'bekkozha-api'=>$law('leads'), 'tvzona-api'=>$law('tvz_leads'),
  'll-api'=>$est('ll_leads', ['buy','invest','business','sell','mortgage','consult','object','rent']), 'zk-api'=>$est('zk_leads', ['buy','sell','mortgage','deal','consult','object','rent']),
  'avangard-api'=>$std('av_leads'), 'assem-api'=>$std('asm_leads'), 'tanvek-api'=>$std('tv_leads'),
  'alina-api'=>fn(array $b, string $ph) => ['INSERT INTO ak_leads(ts,kind,name,phone,msg,st,note) VALUES(?,?,?,?,?,?,?)', [($b['kind'] ?? '') === 'sell' ? 'sell' : 'pick', $S($b['name'] ?? '', 80), $ph, $S($b['msg'] ?? '', 1500), 'new', '']],
  'imarket-api'=>fn(array $b, string $ph) => ['INSERT INTO im_orders(ts,type,name,phone,text,total,status,note) VALUES(?,?,?,?,?,?,?,?)', [$in($b['type'] ?? '', ['buy','trade','ask'], 'ask'), $S($b['name'] ?? '', 80), $ph, $S($b['text'] ?? '', 1500), max(0, min(99999999, is_numeric($b['total'] ?? null) ? (int)round((float)$b['total']) : 0)), 'new', '']],
];
$site = trim((string)($_SERVER['PATH_INFO'] ?? ''), '/');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || !isset($R[$site])) out(['error'=>'Не найдено'], 404);
$raw = (string)file_get_contents('php://input', false, null, 0, 20001); if (strlen($raw) > 20000) out(['error'=>'Слишком длинное сообщение'], 400);
$b = json_decode($raw, true); if (!is_array($b)) out(['error'=>'Неверный запрос'], 400);
if (!empty($b['hp']) || !empty($b['website'])) out(['ok'=>1]); // ловушка для роботов
$c = $b['consent'] ?? null; if (!is_array($c) || empty($c['t']) || empty($c['v'])) out(['error'=>'Поставьте галочку согласия на обработку данных'], 400);
$ph = $S($b['phone'] ?? '', 30); $n = strlen(preg_replace('/\D/', '', $ph)); if ($n < 10 || $n > 15) out(['error'=>'Укажите номер телефона полностью'], 400);
$dir = getenv('ZAYAVKI_DATA') ?: dirname(__DIR__).'/zayavki-data'; $f = "$dir/s-$site.sqlite"; if (!is_file($f)) out(['error'=>'Не получилось отправить. Напишите в WhatsApp'], 503);
try {
  if (!is_file("$dir/salt")) { file_put_contents("$dir/salt", bin2hex(random_bytes(32)), LOCK_EX); chmod("$dir/salt", 0600); }
  $k = substr(hash_hmac('sha256', $site.($_SERVER['REMOTE_ADDR'] ?? ''), (string)file_get_contents("$dir/salt")), 0, 24);
  $l = new SQLite3("$dir/limits.sqlite"); $l->enableExceptions(true); $l->busyTimeout(5000); $l->exec('CREATE TABLE IF NOT EXISTS r(k TEXT, t INTEGER)');
  $l->exec('DELETE FROM r WHERE t<'.(time()-3600)); if ((int)$l->querySingle("SELECT COUNT(*) FROM r WHERE k='$k'") >= 8) out(['error'=>'Слишком много заявок. Позвоните нам, пожалуйста'], 429);
  $l->exec("INSERT INTO r VALUES('$k',".time().')'); $l->close();
  $q = $R[$site]($b, $ph); [$sql, $a] = $q; if (!isset($q[2])) array_unshift($a, (int)round(microtime(true)*1000));
  $d = new SQLite3($f); $d->enableExceptions(true); $d->busyTimeout(8000); $s = $d->prepare($sql);
  foreach ($a as $i => $v) $s->bindValue($i+1, $v, is_int($v) ? SQLITE3_INTEGER : SQLITE3_TEXT);
  $s->execute(); out(isset($q[2]) ? ['ok'=>true, 'id'=>$q[2] ?: $d->lastInsertRowID()] : ['ok'=>1]);
} catch (Throwable $e) { error_log('lead '.$site.': '.$e->getMessage()); out(['error'=>'Не получилось отправить. Напишите в WhatsApp'], 500); }
