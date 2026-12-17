const vertex = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0., 1.); }
`;

// The original blue water palette, with a single height sample and screen-space normals.
const fragment = `#version 300 es
precision highp float;
uniform float time;
uniform vec2 size;
uniform vec4 ripples[8];
out vec4 pixel;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return 2. * mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y) - 1.;
}
float octave(vec2 p, float choppy) {
  p += noise(p);
  vec2 wave = 1. - abs(sin(p));
  wave = mix(wave, abs(cos(p)), wave);
  return pow(1. - pow(wave.x * wave.y, .65), choppy);
}
void main() {
  vec2 pos = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  float aspectScale = 30. / min(size.x, size.y);
  vec2 uv = pos * aspectScale, wave = uv;
  float amp = .6, freq = .16, choppy = 4., height = 0.;
  for (int i = 0; i < 3; ++i) {
    height += amp * (octave((wave + time * .73) * freq, choppy) +
      octave((wave - time * .73) * freq, choppy));
    wave = mat2(1.6,1.2,-1.2,1.6) * wave;
    amp *= .22;
    freq *= 1.9;
    choppy = mix(choppy, 1., .2);
  }
  vec3 normal = normalize(vec3(-dFdx(height) / aspectScale, 7., dFdy(height) / aspectScale));
  float wake = 0.;
  for (int i = 0; i < 8; ++i) {
    float age = time - ripples[i].z;
    if (age < 0. || age > 2.7 || ripples[i].w == 0.) continue;
    vec2 delta = uv - ripples[i].xy * size * aspectScale + normal.xz * .9;
    float radius = length(delta);
    float edge = radius - age * 4.85;
    wake += ripples[i].w * exp(-(edge * edge) / .81 - age * 1.26) * cos(edge * 4.4) * smoothstep(0., .11, age);
  }
  vec3 water = vec3(.34,.71,.84), sky = vec3(.67,.88,.95);
  vec3 light = normalize(vec3(.4,.7,.3));
  float fresnel = pow(1. - max(normal.y, 0.), 3.) * .65;
  float diffuse = pow(max(dot(normal, light) * .4 + .6, 0.), 70.);
  vec3 color = mix(vec3(.069,.316,.428) + diffuse * water * .12, sky, fresnel);
  color += water * ((height - .6) * .18 + .085 * wake);
  vec2 shore = abs(pos / size - .5) * 2.;
  float shallows = smoothstep(.38,.96,length(shore * vec2(.91,.79)) + noise(uv * .25) * .13);
  color = mix(color, color * .69 + vec3(.25,.34,.36), shallows * .74);
  pixel = vec4(pow(max(color, vec3(0.)), vec3(.75)), 1.);
}
`;

export function createWaterRenderer(canvas) {
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'low-power'});
  if (!gl) return null;
  const program = gl.createProgram();
  function attach(type, text) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, 'position');
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(position);
  const uniforms = ['size', 'time', 'ripples[0]'].map(name => gl.getUniformLocation(program, name));
  const waves = new Float32Array(32);
  let lastFrame = -1;
  return {
    resize(width, height) {
      const ratio = Math.min(.85, Math.sqrt(118000 / (width * height)));
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms[0], canvas.width, canvas.height);
      lastFrame = -1;
    },
    draw(scene, reduced) {
      if (gl.isContextLost() || (lastFrame >= 0 && scene.time - lastFrame < (reduced ? .16 : .032))) return;
      lastFrame = scene.time;
      waves.fill(0);
      for (let i = 0; i < Math.min(8, scene.ripples.length); i++) {
        const wave = scene.ripples[scene.ripples.length - 1 - i];
        const offset = i * 4;
        waves[offset] = wave.x;
        waves[offset + 1] = wave.y;
        waves[offset + 2] = wave.born;
        waves[offset + 3] = wave.strength;
      }
      gl.uniform1f(uniforms[1], scene.time);
      gl.uniform4fv(uniforms[2], waves);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

function randomFrom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function paintSurfaceGrain(canvas, width, height) {
  const ratio = Math.min(1, Math.sqrt(540000 / (width * height)));
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const w = canvas.width, h = canvas.height, short = Math.min(w, h);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const image = ctx.createImageData(w, h);
  const data = image.data;
  const random = randomFrom(97531);
  const corner = short * .14;
  for (let y = 0; y < h; y++) {
    const by = Math.abs(y - h * .5) - (h * .5 - short * .051 - corner);
    const waveX = Math.sin(y * .027) * 1.7 + Math.cos(y * .071) * .8;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const bx = Math.abs(x - w * .5) - (w * .5 - short * .051 - corner);
      const grain = random() - .5;
      const edge = Math.hypot(Math.max(bx, 0), Math.max(by, 0)) + Math.min(Math.max(bx, by), 0) -
        corner + waveX + Math.sin(x * .023) * 2.1 + grain * .55;
      const fade = Math.min(1, Math.max(0, 1 + edge / (short * .071)));
      const mask = fade * fade * (3 - 2 * fade);
      if (mask >= 1) {
        data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 255;
      } else {
        const light = grain + .14 > 0;
        const base = light ? 248 : 40;
        const dust = light ? 22 + grain * 62 : -grain * 49;
        data[i] = base + (255 - base) * mask;
        data[i + 1] = light ? Math.min(255, data[i] + 2) : data[i];
        data[i + 2] = light ? Math.min(255, data[i] + 4) : Math.min(255, data[i] + 9);
        data[i + 3] = 255 * mask + dust * (1 - mask);
      }
    }
  }
  ctx.putImageData(image, 0, 0);
}

const reedBanks = [
  [.057, .9, 12, .13, 80], [.105, .92, 9, .08, 72], [.195, .93, 6, .21, 62],
  [.318, .94, 4, .2, 50], [.48, .94, 3, -.13, 37], [.69, .94, 4, -.22, 48],
  [.80, .94, 6, -.18, 59], [.91, .91, 11, -.13, 84], [.955, .84, 8, -.12, 68],
  [.95, .64, 5, .1, 61], [.95, .42, 4, .23, 52], [.944, .26, 5, -.14, 69],
  [.84, .12, 4, .17, 47], [.69, .10, 5, -.08, 51], [.51, .10, 3, -.16, 42],
  [.29, .11, 4, .09, 45], [.16, .12, 5, -.08, 56], [.059, .27, 5, .19, 67],
  [.046, .48, 4, .18, 54], [.045, .65, 5, -.05, 61],
];

export function createReedsRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const topBleed = 72, bottomBleed = 8;
  const random = randomFrom(42);
  const reeds = reedBanks.flatMap(([x, y, count, lean, height]) => Array.from({length: count}, (_, index) => ({
    x: x + (random() - .5) * .042, y: y + (random() - .5) * .026,
    length: height * (.54 + random() * .67), lean: lean + (index / count - .5) * .73,
    width: .7 + random() * 1.15, phase: random() * Math.PI * 2, swing: 2.8 + random() * 4.4,
    cattail: random() > .77, shade: random() > .5 ? '#87a973' : '#729875',
  })));
  let w = 0, h = 0, scale = 1, lastFrame = -1;
  return {
    resize(width, height) {
      w = canvas.width = width;
      h = height;
      canvas.height = height + topBleed + bottomBleed;
      canvas.style.top = `-${topBleed}px`;
      canvas.style.height = `${canvas.height}px`;
      ctx.setTransform(1, 0, 0, 1, 0, topBleed);
      scale = Math.min(1.35, Math.max(.68, Math.min(width, height) / 370));
      lastFrame = -1;
    },
    draw(time, reduced) {
      if (lastFrame >= 0 && (reduced || time - lastFrame < .032)) return;
      lastFrame = time;
      ctx.clearRect(0, -topBleed, w, canvas.height);
      for (const reed of reeds) {
        const x = reed.x * w, y = reed.y * h, length = reed.length * scale;
        const swing = reduced ? 0 : Math.sin(time * 1.11 + reed.phase) * reed.swing;
        // Keep the silhouette inside the viewport when the pond spans its full width.
        const tip = Math.max(5, Math.min(w - 5, x + Math.sin(reed.lean) * length + swing));
        const top = y - Math.cos(reed.lean) * length;
        const mid = x + (tip - x) * .27;
        const half = .54 * reed.width * scale;
        ctx.fillStyle = reed.shade;
        ctx.globalAlpha = .68;
        ctx.beginPath();
        ctx.moveTo(x - half, y);
        ctx.quadraticCurveTo(mid - half, y - length * .62, tip, top);
        ctx.quadraticCurveTo(mid + half, y - length * .57, x + half, y);
        ctx.fill();
        if (!reed.cattail) continue;
        const headX = x + (tip - x) * .69, headY = y - (y - top) * .73;
        ctx.save();
        ctx.translate(headX, headY);
        ctx.rotate(reed.lean * .7 + swing / 45);
        ctx.fillStyle = '#aa957b';
        ctx.globalAlpha = .23;
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.8 * scale, 7.5 * scale, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#745542';
        ctx.globalAlpha = .64;
        ctx.beginPath();
        ctx.ellipse(0, 0, 1.55 * scale, 5.7 * scale, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}
