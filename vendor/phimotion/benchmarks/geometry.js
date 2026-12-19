// SPDX-License-Identifier: MPL-2.0
// Geometry-only microbenchmark. Per frame includes a synchronous pixel read.
export function compare() {
  const make = () => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 360;
    return c;
  };
  const ctx = make().getContext("2d", { willReadFrequently: true }),
    gl = make().getContext("webgl2");
  const p = gl?.createProgram();
  if (gl) {
    for (const [type, body] of [
      [
        gl.VERTEX_SHADER,
        "uniform float t;void main(){int i=gl_InstanceID;float a=t+float(i);vec2 v=vec2(gl_VertexID%2,gl_VertexID/2)-0.5;gl_Position=vec4((vec2(i%25,i/25)*24.+20.+mat2(cos(a),sin(a),-sin(a),cos(a))*v*8.)/vec2(320.,180.)-1.,0.,1.);}",
      ],
      [
        gl.FRAGMENT_SHADER,
        "precision mediump float;out vec4 color;void main(){color=vec4(0.9,0.5,0.2,1.);}",
      ],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, "#version 300 es\n" + body);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error("link");
    gl.useProgram(p);
  }
  const pixels = new Uint8Array(4),
    time = gl?.getUniformLocation(p, "t");
  const report = [];
  for (const n of [200, 325])
    for (const mode of ["Canvas", "WebGL"]) {
      if (!gl && mode === "WebGL") continue;
      const samples = [];
      for (let k = -8; k < 36; k++) {
        const t = k * 0.01,
          start = performance.now();
        if (mode === "Canvas") {
          ctx.resetTransform();
          ctx.clearRect(0, 0, 640, 360);
          ctx.fillStyle = "#e98232";
          for (let i = 0; i < n; i++) {
            ctx.setTransform(
              1,
              0,
              0,
              1,
              (i % 25) * 24 + 20,
              Math.floor(i / 25) * 24 + 20,
            );
            ctx.rotate(i + t);
            ctx.fillRect(-4, -4, 8, 8);
          }
          ctx.getImageData(0, 0, 1, 1);
        } else {
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform1f(time, t);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        }
        if (k >= 0) samples.push(performance.now() - start);
      }
      samples.sort((a, b) => a - b);
      report.push([mode, n, samples[18].toFixed(2), samples[34].toFixed(2)]);
    }
  return report;
}
