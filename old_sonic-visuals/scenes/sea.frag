// 海: 低音で波が高くなり、高音で月明かりがきらめく
float height(vec2 p, int detail) {
  float h = 0.0, a = 0.32 + uBass * 0.42, f = 0.55, ang = 0.4;
  for (int i = 0; i < detail; i++) {
    vec2 d = vec2(sin(ang), cos(ang));
    float s = sin(dot(p, d) * f + uFlow * (0.9 + f * 0.35) + noise(p * f * 0.5) * 2.5);
    h += a * (1.0 - pow(abs(s), 0.8)); // 山をとがらせる
    a *= 0.48; f *= 1.85; ang += 1.9;
  }
  return h;
}
vec3 sky(vec3 d) {
  float y = max(d.y, 0.0);
  vec3 c = mix(vec3(0.30, 0.16, 0.26), vec3(0.03, 0.06, 0.16), smoothstep(0.0, 0.28, y));
  c = mix(c, vec3(0.008, 0.015, 0.05), smoothstep(0.2, 0.8, y));
  float m = distance(d, normalize(vec3(0.0, 0.24, 1.0)));
  c += vec3(1.0, 0.88, 0.68) * smoothstep(0.062, 0.057, m) * 0.85;
  c += vec3(0.75, 0.45, 0.35) * exp(-m * 7.0) * (0.28 + uBass * 0.35);
  return c;
}
vec3 scene(vec2 uv) {
  vec2 q = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec3 ro = vec3(0.0, 2.3 + 0.12 * sin(uTime * 0.5), uTime * 0.4);
  vec3 rd = normalize(vec3(q.x, q.y - 0.02, 1.15));
  vec3 bg = sky(rd);
  vec2 g = floor(uv * uRes / 3.0);
  bg += step(0.9985, hash(g)) * smoothstep(0.08, 0.3, rd.y) * (0.25 + 0.6 * uHigh);
  if (rd.y > -0.005) return bg;
  // 波面の上端と下端の間だけを調べる
  float t0 = (ro.y - 1.6) / -rd.y, t1 = ro.y / -rd.y, t = t0, prev = t0;
  for (int i = 0; i < 28; i++) {
    float s = mix(t0, t1, float(i + 1) / 28.0);
    vec3 p = ro + rd * s;
    if (p.y < height(p.xz, 4)) { t = s; break; }
    prev = s; t = s;
  }
  for (int i = 0; i < 5; i++) {
    float m = (prev + t) * 0.5; vec3 p = ro + rd * m;
    if (p.y < height(p.xz, 4)) t = m; else prev = m;
  }
  vec3 p = ro + rd * t;
  float e = 0.02 + t * 0.006;
  float h = height(p.xz, 6);
  vec3 n = normalize(vec3(h - height(p.xz + vec2(e, 0), 6), e * 1.6, h - height(p.xz + vec2(0, e), 6)));
  n = normalize(mix(n, vec3(0, 1, 0), smoothstep(5.0, 60.0, t) * 0.75));
  float fres = 0.03 + 0.97 * pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
  vec3 r = reflect(rd, n); r.y = abs(r.y);
  vec3 water = mix(vec3(0.004, 0.03, 0.06), vec3(0.02, 0.16, 0.20), clamp(h * 0.7, 0.0, 1.0));
  vec3 c = mix(water, sky(r), min(fres, 0.8));
  c += vec3(1.0, 0.8, 0.6) * pow(max(dot(r, normalize(vec3(0.0, 0.24, 1.0))), 0.0), 90.0) * (0.5 + uHigh * 1.5);
  return mix(c, sky(vec3(rd.x, 0.0, rd.z)), smoothstep(15.0, 160.0, t) * 0.85);
}
