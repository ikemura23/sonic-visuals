// 波形: いま鳴っている音の形と、その残像
vec3 scene(vec2 uv) {
  float aspect = uRes.x / uRes.y;
  float y = uv.y - 0.5;
  vec3 col = mix(vec3(0.005, 0.015, 0.035), vec3(0.01, 0.05, 0.08), exp(-abs(y) * 5.0));
  col += vec3(0.02, 0.10, 0.14) * uBass * exp(-abs(y) * 4.0);
  float edge = smoothstep(0.0, 0.18, uv.x) * smoothstep(1.0, 0.82, uv.x);
  for (int i = 7; i >= 0; i--) {
    float k = float(i) / 7.0;
    float amp = edge * (0.30 + k * 0.10);
    float x = 0.5 + (uv.x - 0.5) * (0.6 - k * 0.05);
    float e = 1.0 / 512.0;
    float v = (wave(x - e, float(i)) + 2.0 * wave(x, float(i)) + wave(x + e, float(i))) * 0.25 * amp;
    float slope = (wave(x + e, float(i)) - wave(x - e, float(i))) * amp / (2.0 * e) * 0.6 / aspect;
    v += edge * 0.018 * sin(uv.x * 7.0 + uTime * 0.8 + k * 3.0) * (1.0 + k); // 無音でもゆれる
    float d = abs(y - v) / sqrt(1.0 + slope * slope);
    vec3 tint = mix(vec3(0.55, 1.0, 0.92), mix(vec3(0.10, 0.45, 0.95), vec3(0.75, 0.20, 0.65), k), smoothstep(0.0, 0.35, k));
    float power = i == 0 ? 1.0 : 0.38 * (1.0 - k * 0.7);
    col += tint * power * (smoothstep(0.0028, 0.0006, d) + 0.0022 / (d + 0.004) * (0.35 + uBass * 0.5));
  }
  return col;
}
