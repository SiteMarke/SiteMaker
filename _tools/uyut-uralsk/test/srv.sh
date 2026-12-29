#!/bin/bash
# сайт и CRM на 8096, сервер на 8787: ./test/srv.sh, потом http://127.0.0.1:8096/crm/#setup=proba-code
cd "$(dirname "$0")/.."
for p in 8096 8787; do P=$(lsof -ti "tcp@127.0.0.1:$p" -s tcp:LISTEN); [ -n "$P" ] && kill $P; done; pkill -f "node test/env.mjs 8787"; sleep 1
UYUT_API=http://127.0.0.1:8787 node build.mjs out || exit 1
setsid nohup python3 -m http.server 8096 --bind 127.0.0.1 --directory out </dev/null >/tmp/site.log 2>&1 &
: > /tmp/api.log; setsid nohup node test/env.mjs 8787 </dev/null >/tmp/api.log 2>&1 &
for i in $(seq 1 40); do sleep .5; grep -q сервер /tmp/api.log && break; done; cat /tmp/api.log
