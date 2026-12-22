#!/bin/bash
# The trip in stills:  TIME=18:20 bash next/art3d/view/sail.sh geo Spanish 1280x800   -> next/shots/sail.jpg
cd "$(dirname "$0")/../../.."; a=("world.actor('player').place('boat'); await wait(900); world.engine.act(); await wait(500); [...document.querySelectorAll('dialog button')].find(x=>x.innerText.includes('$2')).click(); for (let i=0;i<300&&!(world.place==='sea'&&world.state().ready);i++) await wait(50); world.pause('look'); await at(.2)" s0)
f=(s0.png); for i in 1 2 3 4 5; do a+=("await at(1.95)" s$i); f+=(s$i.png); done
node next/art3d/view/play.mjs $1 $3 "${a[@]}"; cd next/shots; python ../art3d/view/sheet.py sail.jpg ${4:-2} ${5:-900} "${f[@]}"
