// 山と川: 中音で稜線が光り、低音で川の流れが強まり、高音で星がまたたく
float ridge(float x, float seed, float rough) {
  float s = 0.0, a = 0.5, f = 1.0;
  for (int i = 0; i < 6; i++) { s += a * (1.0 - abs(2.0 * noise(vec2(x * f + seed, seed * 1.7)) - 1.0)); f *= 2.1; a *= rough; }
  return s;
}
vec3 skyAt(vec2 q) {
  vec3 c = mix(vec3(0.10, 0.20, 0.28), vec3(0.012, 0.02, 0.07), smoothstep(0.0, 0.5, q.y));
  c += vec3(0.05, 0.28, 0.24) * uMid * fbm(vec2(q.x * 2.0 + uTime * 0.05, q.y * 5.0 - uTime * 0.08)) * smoothstep(0.02, 0.25, q.y);
  float m = length(q - vec2(0.42, 0.33));
  c += vec3(0.95, 0.93, 0.82) * smoothstep(0.036, 0.033, m) * 0.85 + vec3(0.25, 0.32, 0.36) * exp(-m * 8.0);
  return c;
}
vec3 landscape(vec2 q, bool stars) {
  vec3 c = skyAt(q);
  if (stars) {
    vec2 g = q * 90.0, id = floor(g);
    float r = hash(id);
    vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) * 0.6 + 0.2;
    float tw = 0.5 + 0.5 * sin(uTime * 3.0 + r * 900.0);
    c += step(0.93, r) * smoothstep(0.12, 0.02, length(fract(g) - o)) * smoothstep(0.05, 0.25, q.y) * (0.35 + uHigh * 1.4 * tw);
  }
  for (int i = 0; i < 4; i++) {
    float k = float(i) / 3.0;
    float top = mix(0.02, -0.015, k) + mix(0.27, 0.10, k) * ridge(q.x * mix(1.3, 2.4, k) + uTime * 0.004 * (k + 0.3), 3.7 + float(i) * 9.1, 0.42);
    top *= mix(1.0, smoothstep(0.0, 0.55, abs(q.x + 0.05)) * 0.8 + 0.2, k); // 中央を谷にする
    float d = q.y - top;
    vec3 body = mix(vec3(0.075, 0.15, 0.21), vec3(0.008, 0.028, 0.035), k);
    body += vec3(0.05, 0.10, 0.12) * (1.0 - k) * smoothstep(0.12, 0.0, q.y); // ふもとの霧
    body += vec3(0.25, 0.75, 0.65) * exp(d * 90.0) * (0.05 + uMid * 0.6) * (1.0 - k * 0.6);
    c = mix(c, body, smoothstep(0.0015, -0.0015, d));
  }
  return c;
}
vec3 scene(vec2 uv) {
  vec2 q = vec2((uv.x - 0.5) * uRes.x / uRes.y, uv.y - 0.46);
  if (q.y > 0.0) return landscape(q, true);
  // 地面: 手前ほど大きく見えるよう奥行きに変換
  float z = 0.12 / (-q.y + 0.006), x = q.x * z;
  float center = -0.05 * z + 0.55 * sin(z * 0.55 + 0.6) * smoothstep(0.2, 3.0, z);
  float width = 0.34 + 0.05 * noise(vec2(z * 3.0, 2.0));
  float d = abs(x - center) - width;
  float aa = 0.004 * z + 0.004;
  float grass = fbm(vec2(x * 9.0, z * 9.0));
  vec3 land = mix(vec3(0.006, 0.022, 0.024), vec3(0.02, 0.065, 0.055), grass);
  land = mix(land, vec3(0.055, 0.11, 0.14), smoothstep(1.0, 9.0, z));
  // 川: 風景を映し、流れでゆらす
  vec2 fl = vec2((x - center) * 7.0, z * 3.0 + uFlow * 1.6);
  float r1 = fbm(fl), r2 = fbm(fl * vec2(2.2, 1.4) + 9.0);
  float strength = 0.25 + uBass * 0.75;
  vec2 m = vec2(q.x + (r1 - 0.5) * 0.16 * strength, -q.y * 0.9 + (r2 - 0.5) * 0.12 * strength);
  vec3 river = landscape(vec2(m.x, abs(m.y)), false) * 0.75 + vec3(0.01, 0.05, 0.07);
  float streak = smoothstep(0.60, 0.80, fbm(vec2((x - center) * 16.0, z * 2.2 + uFlow * 2.2)));
  river += vec3(0.45, 0.85, 0.85) * streak * (0.10 + uBass * 0.8);
  vec3 c = mix(river, land, smoothstep(-aa, aa, d));
  c += vec3(0.3, 0.7, 0.65) * exp(-abs(d) * 26.0) * (0.04 + uBass * 0.30); // 岸の光
  return c;
}
