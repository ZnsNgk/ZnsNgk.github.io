// LeNet from CNN_Course/CNN_MNIST/model.py. Activations use PyTorch's C × H × W order.
// The example weights were trained separately on MNIST for this demonstration.
(() => {
  'use strict';

  const data = window.CNNLeNetData;
  const bytes = encoded => Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  const [conv1, conv3, conv5, fc6, head] = data.layers.map(({ weights, scale, bias }) => {
    const quantized = new Int8Array(bytes(weights).buffer);
    const stride = quantized.length / bias.length;
    const w = Float32Array.from(quantized, (q, i) => q * scale[Math.floor(i / stride)]);
    return { w, bias: new Float32Array(bias) };
  });
  const samples = data.samples.map(s => Float32Array.from(bytes(s), x => x / 255));
  delete window.CNNLeNetData;

  // C1 uses two pixels of zero padding so the output stays 28 × 28.
  function pad(input) {
    const pixels = new Float32Array(32 * 32);
    for (let i = 0; i < 784; i++) {
      pixels[(Math.floor(i / 28) + 2) * 32 + i % 28 + 2] = input[i];
    }
    return pixels;
  }

  function convRelu(x, side, { w, bias }) {
    const size = side - 4;
    const y = new Float32Array(size * size * bias.length);
    const stride = w.length / bias.length;
    let index = 0;
    for (let c = 0; c < bias.length; c++) {
      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          let sum = bias[c];
          let k = c * stride;
          for (let channel = 0; channel < x.length; channel += side * side) {
            let p = channel + row * side + col;
            for (let i = 0; i < 5; i++, p += side) {
              for (let j = 0; j < 5; j++) sum += x[p + j] * w[k++];
            }
          }
          y[index++] = Math.max(0, sum);
        }
      }
    }
    return y;
  }

  function pool2(x, side) {
    const y = new Float32Array(x.length / 4);
    let index = 0;
    for (let row = 0; row < x.length; row += 2 * side) {
      for (let p = row; p < row + side; p += 2) {
        y[index++] = Math.max(x[p], x[p+1], x[p+side], x[p+side+1]);
      }
    }
    return y;
  }

  function dense(x, { w, bias }, relu) {
    const y = new Float32Array(bias.length);
    let k = 0;
    for (let i = 0; i < bias.length; i++) {
      let sum = bias[i];
      for (let j = 0; j < x.length; j++) sum += x[j] * w[k++];
      y[i] = relu ? Math.max(0, sum) : sum;
    }
    return y;
  }

  function predict(input) {
    if (input.length !== 784) throw new RangeError('Expected 28 × 28 grayscale pixels.');
    const c1 = convRelu(pad(input), 32, conv1);
    const s2 = pool2(c1, 28);
    const c3 = convRelu(s2, 14, conv3);
    const s4 = pool2(c3, 10);
    // Each 5 × 5 C5 filter sees the entire S4 map and produces just one value.
    const c5 = dense(s4, conv5, true);
    const f6 = dense(c5, fc6, true);
    const logits = dense(f6, head, false);
    const max = Math.max(...logits);
    const probs = logits.map(value => Math.exp(value - max));
    const total = probs.reduce((sum, value) => sum + value, 0);
    for (let i = 0; i < probs.length; i++) probs[i] /= total;
    return { probs, c1, s2, c3, s4, c5, f6, logits };
  }

  const kernels = Array.from(conv1.bias, (_, i) => conv1.w.slice(i * 25, (i+1) * 25));
  window.CNNDigits = { samples, predict, kernels, biases: conv1.bias.slice() };
})();
