// Fold, the paper crane, drawn live: the same shapes as in the app (scripts/characters/fold.py), one sheet that refolds itself.
const Paper = (() => {
  const A = '#F2543D', B = '#D93A2B', C = '#B32A22', L = '#FF7F61', K = '#8C1D1B', GOLD = '#F3C669', TAU = Math.PI * 2
  const { sin, cos, min, max, abs, PI } = Math
  const ease = t => t * t * (3 - 2 * t)
  let c
  const f = (pts, colour) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = c.strokeStyle = colour; c.lineWidth = .8; c.fill(); c.stroke() }
  const line = (d, colour = GOLD, w = 2.4) => { c.strokeStyle = colour; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)) }
  const group = (move, draw) => { c.save(); move(); draw(); c.restore() }
  const turn = (deg, x, y) => { c.translate(x, y); c.rotate(deg * PI / 180); c.translate(-x, -y) }
  const shadow = (rx, o = .2, y = 238) => { c.save(); c.globalAlpha *= o; c.fillStyle = '#000'; c.beginPath(); c.ellipse(128, y, max(rx, 1), 6, 0, 0, TAU); c.fill(); c.restore() }

  function crane(w = 0, n = 0) {
    const a = [70 - 4 * w, 34 + 46 * w], b = [196 + 6 * w, 40 + 44 * w], h = 92 + n
    f([[140, 164], [238, 104], [164, 188]], C); f([[140, 164], [238, 104], [150, 150]], B)
    f([[122, 176], b, [170, 150], [146, 180]], B); f([[122, 176], b, [140, 128]], C)
    f([[40, h], [60, h + 6], [132, 160], [108, 180]], A); f([[40, h], [108, 180], [88, 166]], C); f([[40, h], [60, h + 6], [16, h + 24]], L)
    f([[134, 178], a, [96, 140]], L); f([[134, 178], a, [148, 146]], A)
    f([[96, 162], [134, 146], [166, 164], [132, 206]], B); f([[96, 162], [134, 146], [132, 206]], A)
    line(`M${a[0]} ${a[1]} L134 178 L96 162`); line(`M${b[0]} ${b[1]} L146 142`); line(`M108 180 L40 ${h} L16 ${h + 24}`)
  }
  function envelope(o = 1) {
    const d = 62 * (1 - o), flap = 92 - 52 * min(1, o * 1.6)
    f([[48, 92], [208, 92], [208, 196], [48, 196]], B)
    if (flap < 91) f([[48, 92], [128, flap], [208, 92]], K)
    f([[76, 58 + d], [180, 58 + d], [180, 170], [76, 170]], '#FFF6E6'); line(`M92 ${76 + d} L164 ${76 + d} M92 ${90 + d} L150 ${90 + d}`, '#C9A77A', 4)
    f([[48, 92], [128, 152], [48, 196]], A); f([[208, 92], [128, 152], [208, 196]], C); f([[48, 196], [128, 138], [208, 196]], L)
    line('M48 196 L128 138 L208 196'); line('M48 92 L112 140 M208 92 L144 140')
  }
  function star(angle, k) {
    for (let i = 0; i < 8; i++) {
      const a = (i * 45 - 90) * PI / 180 + angle, q = (t, r) => [128 + r * k * cos(t), 130 + r * k * sin(t)], tip = q(a, i % 2 ? 72 : 98)
      f([[128, 130], q(a - PI / 8, 38), tip], i % 2 ? L : A); f([[128, 130], tip, q(a + PI / 8, 38)], i % 2 ? C : B)
      line(`M128 130 L${tip[0]} ${tip[1]}`)
    }
  }
  function lotus(o) {
    for (const [a, h, w, right, left] of [[-72, 92, 22, K, C], [72, 92, 22, K, C], [-46, 108, 24, C, B], [46, 108, 24, C, B], [-22, 120, 25, B, A], [22, 120, 25, B, A], [0, 126, 26, A, L]])
      group(() => turn(a * o, 128, 204), () => {
        f([[128, 204], [128 - w, 204 - h * .55], [128, 204 - h]], left); f([[128, 204], [128 + w, 204 - h * .55], [128, 204 - h]], right); line(`M128 204 L128 ${204 - h}`)
      })
    f([[92, 204], [164, 204], [128, 224]], K)
  }
  function boat() {
    f([[128, 92], [186, 176], [128, 176]], C); f([[128, 92], [70, 176], [128, 176]], L); f([[30, 164], [226, 164], [184, 214], [72, 214]], B); f([[30, 164], [128, 176], [72, 214]], A)
    f([[226, 164], [128, 176], [184, 214]], C); f([[72, 214], [128, 176], [184, 214]], B); line('M30 164 L128 176 L226 164'); line('M128 92 L128 176')
  }
  function plane() { f([[58, 0], [-46, -30], [-30, 0]], L); f([[58, 0], [-30, 0], [-40, 24]], C); f([[58, 0], [-30, 0], [-52, 14]], A); line('M-46 -30 L58 0 L-52 14') }
  function concertina(u) {
    const sq = .5 - .5 * cos(TAU * 2 * u), th = (11 + 15 * sq) * PI / 180, pol = (a, r) => [128 + r * sin(a), 338 - r * cos(a)]
    for (const [k, t0] of [.3, .8].entries()) {
      const t = ((u - t0 + 1) % 1) / .6
      if (t < 1) group(() => { c.globalAlpha *= min(1, 6 * t) * min(1, 3 * (1 - t)); c.translate(128 + (k ? 62 : -62) * t, 108 - 72 * t); c.scale(k ? -.2 : .2, .2); c.translate(-128, -128) }, () => crane(.5 + .5 * sin(TAU * 5 * t)))
    }
    group(() => { c.translate(0, 6 - 6 * max(0, cos(TAU * 4 * u)) ** 2); turn(4 * sin(TAU * u), 128, 226) }, () => {
      for (let i = 0; i < 12; i++) {
        const a = -th + th * i / 6, b = -th + th * (i + 1) / 6, [hi, lo] = i % 2 ? [212, 226] : [226, 212], p = pol(a, hi), q = pol(b, lo)
        f([p, q, pol(b, 132 + (i % 2 ? 6 : 0)), pol(a, 132 + (i % 2 ? 0 : 6))], [L, B, A, C][i % 4]); line(`M${p[0]} ${p[1]} L${q[0]} ${q[1]}`)
      }
      for (const m of [-1, 1]) {
        const bd = (dx, r) => { const [x, y] = pol(m * th, r); return [x + m * dx * cos(th), y + dx * sin(th)] }
        f([bd(-3, 122), bd(17, 128), bd(17, 224), bd(-3, 234)], m < 0 ? A : C); f([bd(9, 125), bd(17, 128), bd(17, 224), bd(9, 230)], m < 0 ? L : B)
        line('M' + [bd(-3, 122), bd(17, 128), bd(17, 224), bd(-3, 234)].map(p => p.join(' ')).join(' L') + ' Z')
        for (const r of [150, 172, 194]) { const [x, y] = bd(12, r); c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill() }
      }
    })
  }

  // Each drawing at a moment t, in seconds. All of them loop without a jump.
  const shapes = {
    crane(t, look) { const u = t / 3.4 % 1; group(() => c.translate(0, 5 - 4 * sin(TAU * (u - .1))), () => crane(.5 - .5 * cos(TAU * u), 2.5 * sin(TAU * 2 * u) + look * 14)) },
    envelope(t) { const u = t / 4 % 1; group(() => { c.translate(0, 8 - 3 * abs(sin(TAU * 1.5 * u))); turn(-5 + 2.5 * sin(TAU * u), 128, 140) }, () => envelope(.86 + .16 * sin(TAU * 3 * u))) },
    star(t) { const u = t / 5 % 1; star(TAU * u, .92 + .08 * sin(TAU * 4 * u)) },
    lotus(t) { const u = t / 5 % 1; group(() => c.translate(0, 3 * sin(TAU * u)), () => lotus(.94 + .07 * sin(TAU * u))) },
    boat(t) {
      const u = t / 5 % 1
      group(() => { c.translate(0, 2 + 3 * sin(TAU * u)); turn(4 * sin(TAU * (u + .2)), 128, 210) }, boat)
      for (const k of [0, 1]) group(() => { c.globalAlpha *= .85 - .3 * k }, () => line('M' + Array.from({ length: 37 }, (_, x) => `${20 + x * 6} ${226 + k * 8 + 3 * sin(x * .7 + TAU * (u + k * .3))}`).join(' L'), '#8FB8E8', 4))
    },
    concertina(t) { concertina(t / 5 % 1) },
    plane(t) { const u = t / 6 % 1; group(() => { c.translate(128 + 14 * sin(TAU * u), 128 + 18 * sin(TAU * 2 * u)); c.rotate(-.35 + .16 * cos(TAU * 2 * u)); c.scale(1.7, 1.7) }, plane) },
  }
  const floor = { crane: 52, envelope: 58, star: 40, lotus: 62, boat: 0, concertina: 72, plane: 30 }

  // One sheet of paper on a canvas. It turns edge on and comes back as the next shape, as in the app.
  function sheet(canvas) {
    const own = canvas.getContext('2d')
    let now = 'crane', next = null, began = 0, size = 0
    return {
      fold(name, t, still) { if (still) { now = name; next = null } else if (name !== (next ?? now)) { if (next) now = next; next = name; began = t } },
      draw(t, look = 0) {
        const wide = Math.round(canvas.clientWidth * min(devicePixelRatio || 1, 2))
        if (!wide) return
        if (wide !== size) canvas.width = canvas.height = size = wide
        c = own
        c.setTransform(size / 256, 0, 0, size / 256, 0, 0); c.clearRect(0, 0, 256, 256)
        let name = now, k = 1
        if (next) {
          const p = (t - began) / .75
          if (p >= 1) { now = next; next = null; name = now } else if (p < .4) k = cos(p / .4 * PI / 2)
          else { name = next; const q = (p - .4) / .6; k = q < .7 ? 1.07 * ease(q / .7) : 1.07 - .07 * ease((q - .7) / .3) }
        }
        shadow(floor[name] * k, name === 'plane' ? .1 : .2)
        group(() => { c.translate(128, 0); c.scale(max(.03, k), 1); c.translate(-128, 0); turn((1 - min(k, 1)) * -8, 128, 150) }, () => shapes[name](t, look))
      },
    }
  }
  return { sheet, names: Object.keys(shapes) }
})()
