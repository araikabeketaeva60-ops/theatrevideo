# Per-clip colour grade (FFmpeg filter chains). Sourced by prepare_media.sh.
# Common look: gentle denoise -> exposure/contrast -> navy shadows / warm highlights -> soft S-curve.
BASE_CURVE="curves=all='0/0.02 0.25/0.22 0.5/0.5 0.78/0.80 1/0.97'"
NAVY="colorbalance=rs=-0.04:gs=-0.01:bs=0.06:rm=0.0:bm=0.01:rh=0.03:gh=0.01:bh=-0.03"
declare -A GRADE
# 0310 wide yard, sodium/LED lights, upscaled from 720p
GRADE[0310]="hqdn3d=2.5:2:4:4,eq=contrast=1.05:brightness=-0.01:saturation=1.10:gamma=0.98,${NAVY},${BASE_CURVE}"
# 0311 headlights + smoke, slightly warm/grey -> cool shadows
GRADE[0311]="hqdn3d=2:1.5:3:3,eq=contrast=1.07:brightness=-0.015:saturation=1.08:gamma=0.97,${NAVY},${BASE_CURVE}"
# 0312 flag detail: protect cyan/gold, modest saturation
GRADE[0312]="hqdn3d=1.5:1.2:3:3,eq=contrast=1.05:brightness=-0.01:saturation=1.06:gamma=0.98,colorbalance=rs=-0.03:bs=0.05:rh=0.02:bh=-0.02,${BASE_CURVE}"
# 0313 child close-up + flag; magenta-ish ground -> neutralise, keep skin natural
GRADE[0313]="hqdn3d=1.5:1.2:3:3,eq=contrast=1.04:brightness=0.0:saturation=1.03:gamma=0.97,colorbalance=rs=-0.02:gs=0.01:bs=0.04:rm=0.01:gm=0.01:rh=0.02:bh=-0.02,${BASE_CURVE}"
# 0314 child close-up (dark, purple cast) -> lift a bit, reduce magenta
GRADE[0314]="hqdn3d=2:1.5:3:3,eq=contrast=1.04:brightness=0.02:saturation=1.0:gamma=1.06,colorbalance=rs=-0.02:gs=0.02:bs=0.03:rm=0.0:gm=0.02:bm=-0.01:rh=0.02:gh=0.01:bh=-0.02,${BASE_CURVE}"
# 0315 moving convoy, very dark, upscaled from 720p
GRADE[0315]="hqdn3d=3:2.5:4:4,eq=contrast=1.06:brightness=0.01:saturation=1.08:gamma=1.05,${NAVY},${BASE_CURVE}"
