#!/bin/bash
# usage: sheet.sh <out> <w> <h> <cols> <shot...>   -> grid sheet from test/shots
cd /d/AiAnimationSkill/santa-wish/app/test/shots
export PATH="/c/Users/USER/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg.Shared_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build-shared/bin:$PATH"
out="$1"; w="$2"; h="$3"; cols="$4"; shift 4; n=$#; in=""; f=""; ins=""; lay=""; i=0
for s in "$@"; do in="$in -i $s.jpg"; f="$f[$i]scale=$w:$h[v$i];"; ins="$ins[v$i]"; lay="$lay$(( (i%cols)*w ))_$(( (i/cols)*h ))|"; i=$((i+1)); done
ffmpeg -y -loglevel error $in -filter_complex "$f${ins}xstack=inputs=$n:layout=${lay%|}:fill=black" -q:v 3 "_$out.jpg" && echo "test/shots/_$out.jpg"
