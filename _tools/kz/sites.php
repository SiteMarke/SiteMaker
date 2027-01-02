<?php
/* Серверы сайтов, которым разрешено хранить заявки. */
$r = [];
foreach (['ae-api','alina-api','asb-api','assem-api','asyl-api','avangard-api','bekkozha-api','bjplast-api','diana-api','imarket-api','izumrud-api','ll-api','pro-yxod-api','r7-api','sat-estate-api','sites-api','sitemaker-crm','sulu-api','tanvek-api','tumar-api','tvzona-api','uyut-api','uyut-uralsk-api','vertebra-api','zanken-api','zk-api','konys-api','adal-api','petropovar-api','golden-api'] as $n) $r[$n] = "https://$n.tamerlankajrolla2.workers.dev";
$r['bs-api'] = 'https://bs-api.baspana-service.workers.dev'; // свой аккаунт у клиента
return $r;
