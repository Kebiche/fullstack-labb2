#!/bin/bash
set -e
BASE=http://localhost:8080
P=0; F=0
TS=$(date +%s)
ok() { if [ "$3" = "$4" ]; then echo "OK $1: $2"; P=$((P+1)); else echo "FAIL $1: $2 (got $4)"; F=$((F+1)); fi; }

R=$(curl -s -X POST $BASE/api/auth/register -H 'Content-Type: application/json' -d '{"username":"pat'$TS'","password":"hemligt123","role":"PATIENT"}')
PU=$(echo $R|jq -r .id); ok 1 "Register patient" "pat$TS" "$(echo $R|jq -r .username)"

R=$(curl -s -X POST $BASE/api/auth/register -H 'Content-Type: application/json' -d '{"username":"doc'$TS'","password":"hemligt123","role":"DOCTOR"}')
DU=$(echo $R|jq -r .id); ok 2 "Register doctor" "doc$TS" "$(echo $R|jq -r .username)"

R=$(curl -s -X POST $BASE/api/auth/login -H 'Content-Type: application/json' -d '{"username":"pat'$TS'","password":"hemligt123"}')
ok 3 "Login patient" PATIENT "$(echo $R|jq -r .role)"

R=$(curl -s -X POST $BASE/api/auth/login -H 'Content-Type: application/json' -d '{"username":"doc'$TS'","password":"hemligt123"}')
ok 4 "Login doctor" DOCTOR "$(echo $R|jq -r .role)"

R=$(curl -s -X POST $BASE/api/patients -H 'Content-Type: application/json' -d '{"name":"Test Patient","ssNumber":"'$TS'-1234","userId":'$PU'}')
PI=$(echo $R|jq -r .id); ok 5 "Create patient" "Test Patient" "$(echo $R|jq -r .name)"

R=$(curl -s -X POST $BASE/api/practitioners -H 'Content-Type: application/json' -d '{"name":"Test Doktor","title":"Lakare","userId":'$DU'}')
PRI=$(echo $R|jq -r .id); ok 6 "Create practitioner" "Test Doktor" "$(echo $R|jq -r .name)"

R=$(curl -s -X POST $BASE/api/patients/$PI/conditions -H 'Content-Type: application/json' -d '{"description":"Cold","practitionerId":'$PRI'}')
ok 7 "Add condition" Cold "$(echo $R|jq -r .description)"

R=$(curl -s $BASE/api/patients/$PI/conditions)
ok 8 "Get conditions" Cold "$(echo $R|jq -r '.[0].description')"

R=$(curl -s "$BASE/api/search/patients?name=Test")
ok 9 "Search patient" "Test Patient" "$(echo $R|jq -r '.[0].name')"

R=$(curl -s -X POST $BASE/api/messages -H 'Content-Type: application/json' -d '{"senderId":'$DU',"receiverId":'$PU',"content":"Hej"}')
ok 10 "Send message" Hej "$(echo $R|jq -r .content)"

R=$(curl -s $BASE/api/messages/user/$PU)
ok 11 "Get messages" Hej "$(echo $R|jq -r '.[0].content')"

sleep 3
R=$(curl -s "$BASE/api/search/patients/kafka?name=Test")
ok 12 "Kafka cache VG" "Test Patient" "$(echo $R|jq -r '.[0].name')"

echo ""; echo "Result: $P/12"
[ $F -gt 0 ] && echo "FAILED: $F" && exit 1
echo "ALL PASSED"; exit 0
