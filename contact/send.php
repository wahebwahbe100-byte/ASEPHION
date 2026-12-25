<?php
declare(strict_types=1);
// PHP 8.1+ with the hosting provider's outgoing mail service.
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function reply(int $status): never {
    http_response_code($status);
    echo json_encode(['received' => $status === 200]);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') reply(405);
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin') reply(403);
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') reply(415);
$config = dirname(__DIR__,2).'/asephion-mail.php';
if (!is_file($config)) reply(503);
$options = require $config;
if (($options['approved'] ?? false) !== true) reply(503);
foreach (['recipient','sender'] as $name) {
    if (!filter_var($options[$name] ?? '',FILTER_VALIDATE_EMAIL)) reply(503);
}
if (!isset($_SERVER['HTTP_ORIGIN']) || $_SERVER['HTTP_ORIGIN'] !== $options['origin']) reply(403);
$raw = file_get_contents('php://input',false,null,0,32769);
if ($raw === false || strlen($raw)>32768) reply(413);
$data = json_decode($raw,true);
if (!is_array($data) || ($data['website'] ?? null) !== '') reply(422);
$services = ['technology-transfer','process-performance-qualification','process-scale-up','sterile-biologics','aseptic-process-simulation','single-use-systems','oral-solid-dosage','pharmaceutical-packaging','product-launch','annex-1-contamination-control','regulatory-filing-support'];
$fields = ['name'=>100,'company'=>160,'email'=>254,'service'=>80,'country'=>100,'phone'=>40,'platform'=>80,'stage'=>100,'timeline'=>140,'description'=>4000];
$body = '';
foreach ($fields as $field=>$limit) {
    $value=$data[$field] ?? '';
    if (!is_string($value) || preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/',$value)) reply(422);
    if ($field !== 'description' && preg_match('/[\r\n]/',$value)) reply(422);
    $value=trim($value);
    if (preg_match_all('/./us',$value)>$limit) reply(422);
    if (in_array($field,['name','company','email','service','description'],true) && !preg_match('/\S/u',$value)) reply(422);
    if ($field==='email' && !filter_var($value,FILTER_VALIDATE_EMAIL)) reply(422);
    if ($field==='service' && !in_array($value,$services,true)) reply(422);
    if ($field==='platform' && !in_array($value,['','Sterile','Oral Solid','Packaging','Other'],true)) reply(422);
    if ($field==='stage' && !in_array($value,['','Development & scale-up','Technology transfer','Qualification & validation','Regulatory filing','Launch preparation','Commercial manufacturing','Other / to be agreed'],true)) reply(422);
    if ($value!=='') $body.=ucfirst($field).": ".$value."\r\n";
    $data[$field]=$value;
}
// Per-address and total request limits. No enquiry text is stored in this file.
$fp=fopen(dirname($config).'/.asephion-rate','c+');
if (!$fp || !flock($fp,LOCK_EX)) reply(503);
$now=time();
$key=hash('sha256',($_SERVER['REMOTE_ADDR'] ?? 'unknown').'|'.__DIR__);
$recent=array_values(array_filter(json_decode(stream_get_contents($fp),true) ?: [],static fn($r)=>$r[0]>$now-60));
if (count($recent)>=30 || count(array_keys(array_column($recent,1),$key,true))>=3) reply(429);
$recent[]=[$now,$key];
rewind($fp);
if (!ftruncate($fp,0) || !fwrite($fp,json_encode($recent))) reply(503);
fclose($fp);
$headers=['From'=>'ASEPHION <'.$options['sender'].'>','Reply-To'=>$data['email'],'MIME-Version'=>'1.0','Content-Type'=>'text/plain; charset=UTF-8','Content-Transfer-Encoding'=>'base64'];
$ok=mail($options['recipient'],'ASEPHION enquiry - '.$data['service'],chunk_split(base64_encode($body)), $headers);
reply($ok ? 200 : 502);
