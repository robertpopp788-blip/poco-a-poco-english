#!/bin/bash
# Pictures of a place in the real engine, on one sheet:  bash next/art3d/view/tour.sh es 12:00 1280x800 "[0,4]" "'dock'" "far"
# far = the whole island from above the sea.   -> next/shots/<place>-tour.jpg
cd "$(dirname "$0")/../../.."; p=$1; t=$2; s=$3; shift 3; a=(); f=(); i=0
for at in "$@"; do i=$((i+1)); n=$p-$i.png; f+=("$n")
  case "$at" in far) js="world.look({at:[0,1],dist:58,pitch:33,lift:0});0";; look:*) js="world.look(${at#look:});0";; *) js="world.open('$p',{at:$at});0";; esac
  a+=("$n" "place=$p&time=$t" "$s" "$js"); done
node next/test/world/shot.mjs "${a[@]}" | grep -vE "^0$|main-css|favicon"; cd next/shots; python ../art3d/view/sheet.py "$p-tour.jpg" 2 900 "${f[@]}"
