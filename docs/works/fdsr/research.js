(() => {
  'use strict';

  // FDSR, IEEE TIP 2024, Tables I–X. Each table is indexed by magnification.
  // Rows follow the paper. Columns are PSNR/SSIM pairs in dataset order (PSNR
  // only in II), followed by parameters (M) and FLOPs (G) where reported.
  // Null is unreported, including ×4 q=64 in Table VIII.
  const scores = {
    I: {
      2: [
        [33.66, 0.9299, 30.24, 0.8688, 29.56, 0.8431, 26.88, 0.8403, 30.80, 0.9339, null, null],
        [37.76, 0.9590, 33.52, 0.9166, 32.09, 0.8978, 31.92, 0.9256, 38.36, 0.9765, 1.59, 41.9],
        [38.08, 0.9605, 33.74, 0.9170, 32.23, 0.9013, 32.22, 0.9326, 38.82, 0.9868, 5.93, 254.6],
        [38.12, 0.9609, 33.80, 0.9193, 32.26, 0.9006, 32.48, 0.9317, null, null, 4.97, 215.0],
        [38.15, 0.9610, 33.78, 0.9193, 32.25, 0.9005, 32.43, 0.9302, null, null, 0.76, 31.8],
        [38.03, 0.9605, 33.63, 0.9181, 32.20, 0.8999, 32.20, 0.9286, 38.91, 0.9775, 1.03, 44.2],
        [38.10, 0.9609, 33.75, 0.9192, 32.26, 0.9007, 32.41, 0.9311, 38.95, 0.9778, 0.75, 32.6],
        [38.22, 0.9613, 33.84, 0.9196, 32.32, 0.9015, 32.77, 0.9345, null, null, 3.99, 189.6],
        [37.69, 0.9602, 33.51, 0.9181, 32.03, 0.8987, 31.80, 0.9265, 37.64, 0.9759, 6.29, 269.9],
        [38.20, 0.9613, 33.90, 0.9200, 32.33, 0.9011, 32.72, 0.9336, 39.09, 0.9781, 6.29, 269.9]
      ],
      3: [
        [30.39, 0.8682, 27.55, 0.7742, 27.21, 0.7385, 24.46, 0.7349, 26.95, 0.8556, null, null],
        [34.29, 0.9255, 30.29, 0.8407, 29.06, 0.8034, 28.06, 0.8493, 33.50, 0.9440, 1.59, 22.3],
        [34.38, 0.9262, 30.34, 0.8395, 29.08, 0.8041, 28.08, 0.8554, 33.44, 0.9427, 6.12, 116.9],
        [34.55, 0.9282, 30.46, 0.8443, 29.18, 0.8075, 28.50, 0.8597, null, null, 5.64, 108.7],
        [34.53, 0.9281, 30.39, 0.8424, 29.15, 0.8059, 28.33, 0.8538, null, null, 0.77, 14.3],
        [34.42, 0.9273, 30.34, 0.8410, 29.12, 0.8053, 28.20, 0.8528, 33.72, 0.9447, 1.07, 20.6],
        [34.45, 0.9275, 30.40, 0.8435, 29.17, 0.8063, 28.33, 0.8562, 33.86, 0.9462, 0.76, 14.5],
        [34.64, 0.9282, 30.52, 0.8454, 29.20, 0.8080, 28.55, 0.8602, null, null, 4.17, 105.6],
        [34.41, 0.9270, 30.42, 0.8430, 29.12, 0.8054, 28.23, 0.8533, 33.43, 0.9442, 7.30, 139.4],
        [34.73, 0.9296, 30.60, 0.8464, 29.28, 0.8089, 28.82, 0.8651, 34.27, 0.9491, 7.30, 139.4]
      ],
      4: [
        [28.42, 0.8104, 26.00, 0.7027, 25.96, 0.6675, 23.14, 0.6577, 24.89, 0.7866, null, null],
        [32.13, 0.8937, 28.60, 0.7806, 27.58, 0.7349, 26.07, 0.7837, 30.47, 0.9084, 1.59, 17.1],
        [32.07, 0.8903, 28.60, 0.7751, 27.52, 0.7273, 26.04, 0.7896, 30.17, 0.9034, 6.08, 68.7],
        [32.32, 0.8965, 28.72, 0.7843, 27.66, 0.7390, 26.37, 0.7953, null, null, 5.50, 77.3],
        [32.30, 0.8962, 28.68, 0.7830, 27.62, 0.7367, 26.25, 0.7873, null, null, 0.78, 8.2],
        [32.16, 0.8942, 28.62, 0.7810, 27.58, 0.7363, 26.10, 0.7862, 30.59, 0.9084, 1.06, 12.8],
        [32.24, 0.8955, 28.70, 0.7839, 27.63, 0.7379, 26.28, 0.7908, 30.70, 0.9107, 0.77, 8.3],
        [32.40, 0.8975, 28.73, 0.7847, 27.67, 0.7398, 26.39, 0.7955, null, null, 4.14, 77.7],
        [32.20, 0.8950, 28.69, 0.7833, 27.63, 0.7370, 26.23, 0.7901, 30.75, 0.9110, 8.72, 93.8],
        [32.56, 0.8995, 28.85, 0.7881, 27.75, 0.7415, 26.68, 0.8030, 31.24, 0.9174, 8.72, 93.8]
      ]
    },
    II: {
      3: [
        [27.75, 25.93, 26.09],
        [32.91, 29.38, 28.48],
        [34.33, 30.29, 29.06]
      ],
      4: [
        [26.06, 24.58, 24.94],
        [30.58, 27.57, 26.97],
        [32.19, 28.59, 27.58]
      ]
    },
    III: {
      2: [
        [33.52, 0.9171, 31.81, 0.9250, 38.42, 0.9769],
        [33.49, 0.9167, 31.78, 0.9247, 38.37, 0.9768],
        [33.49, 0.9168, 31.74, 0.9243, 38.33, 0.9768]
      ],
      3: [
        [30.30, 0.8406, 27.98, 0.8478, 33.46, 0.9439],
        [30.29, 0.8407, 27.96, 0.8474, 33.47, 0.9439],
        [30.29, 0.8403, 27.98, 0.8476, 33.43, 0.9438]
      ],
      4: [
        [28.59, 0.7812, 26.00, 0.7815, 30.49, 0.9080],
        [28.59, 0.7808, 25.97, 0.7806, 30.48, 0.9073],
        [28.57, 0.7804, 25.95, 0.7802, 30.48, 0.9074]
      ]
    },
    IV: {
      2: [
        [37.90, 0.9600, 32.10, 0.8983, 0.72, 659.68],
        [37.93, 0.9604, 32.15, 0.8993, 1.09, 250.94]
      ],
      3: [
        [34.25, 0.9259, 29.02, 0.8029, 0.72, 659.68],
        [34.34, 0.9265, 29.07, 0.8040, 1.71, 175.40]
      ],
      4: [
        [31.99, 0.8928, 27.49, 0.7326, 0.72, 659.68],
        [32.19, 0.8951, 27.58, 0.7355, 2.58, 148.79]
      ]
    },
    V: {
      2: [
        [33.43, 0.9162, 31.67, 0.9237, 38.21, 0.9763],
        [33.45, 0.9168, 31.64, 0.9236, 38.26, 0.9767],
        [33.52, 0.9171, 31.81, 0.9250, 38.42, 0.9769]
      ],
      3: [
        [30.24, 0.8397, 27.87, 0.8457, 33.20, 0.9422],
        [30.24, 0.8400, 27.85, 0.8451, 33.29, 0.9430],
        [30.30, 0.8406, 27.98, 0.8478, 33.46, 0.9439]
      ],
      4: [
        [28.52, 0.7793, 25.83, 0.7772, 30.18, 0.9042],
        [28.54, 0.7797, 25.86, 0.7771, 30.27, 0.9054],
        [28.59, 0.7812, 26.00, 0.7815, 30.49, 0.9080]
      ]
    },
    VI: {
      2: [
        [33.48, 0.9168, 31.74, 0.9244, 38.39, 0.9768],
        [33.49, 0.9169, 31.78, 0.9248, 38.39, 0.9769],
        [33.50, 0.9167, 31.77, 0.9246, 38.44, 0.9769],
        [33.52, 0.9171, 31.81, 0.9250, 38.42, 0.9769]
      ],
      3: [
        [30.30, 0.8408, 28.00, 0.8482, 33.49, 0.9441],
        [30.30, 0.8407, 27.98, 0.8479, 33.52, 0.9441],
        [30.31, 0.8409, 27.99, 0.8480, 33.44, 0.9438],
        [30.30, 0.8406, 27.98, 0.8478, 33.46, 0.9439]
      ],
      4: [
        [28.61, 0.7816, 26.01, 0.7817, 30.53, 0.9083],
        [28.59, 0.7811, 25.99, 0.7816, 30.48, 0.9080],
        [27.99, 0.7688, 25.20, 0.7562, 28.79, 0.8849],
        [28.59, 0.7812, 26.00, 0.7815, 30.49, 0.9080]
      ]
    },
    VII: {
      2: [
        [33.52, 0.9171, 31.81, 0.9250, 38.42, 0.9769],
        [33.58, 0.9172, 31.92, 0.9261, 38.53, 0.9771],
        [33.59, 0.9175, 32.04, 0.9269, 38.70, 0.9774],
        [33.62, 0.9177, 32.15, 0.9278, 38.76, 0.9774]
      ],
      3: [
        [30.30, 0.8406, 27.98, 0.8478, 33.46, 0.9439],
        [30.34, 0.8415, 28.09, 0.8504, 33.64, 0.9449],
        [30.36, 0.8419, 28.19, 0.8521, 33.71, 0.9453],
        [30.42, 0.8427, 28.26, 0.8535, 33.57, 0.9451]
      ],
      4: [
        [28.59, 0.7812, 26.00, 0.7815, 30.49, 0.9080],
        [28.63, 0.7820, 26.06, 0.7837, 30.61, 0.9094],
        [28.65, 0.7826, 26.16, 0.7868, 30.66, 0.9105],
        [28.69, 0.7829, 26.20, 0.7875, 30.65, 0.9107]
      ]
    },
    VIII: {
      2: [
        [33.28, 0.9149, 31.22, 0.9189, 37.96, 0.9756, 0.35],
        [33.43, 0.9163, 31.73, 0.9242, 38.26, 0.9764, 0.70],
        [33.62, 0.9177, 32.15, 0.9278, 38.76, 0.9774, 1.42],
        [33.71, 0.9185, 32.39, 0.9305, 38.54, 0.9771, 2.95],
        [33.84, 0.9200, 32.72, 0.9331, 38.79, 0.9775, 6.29],
        [33.95, 0.9209, 32.74, 0.9336, 38.70, 0.9771, 14.15]
      ],
      3: [
        [30.11, 0.8370, 27.48, 0.8366, 32.88, 0.9396, 0.35],
        [30.29, 0.8403, 27.90, 0.8463, 33.27, 0.9429, 0.72],
        [30.42, 0.8427, 28.26, 0.8535, 33.57, 0.9451, 1.49],
        [30.53, 0.8450, 28.59, 0.8606, 33.85, 0.9471, 3.21],
        [30.62, 0.8469, 28.82, 0.8642, 34.07, 0.9485, 7.30],
        [30.58, 0.8464, 28.71, 0.8625, 33.78, 0.9472, 18.14]
      ],
      4: [
        [28.38, 0.7759, 25.51, 0.7657, 29.73, 0.8985, 0.36],
        [28.56, 0.7801, 25.88, 0.7780, 30.32, 0.9063, 0.75],
        [28.69, 0.7829, 26.20, 0.7875, 30.65, 0.9107, 1.59],
        [28.79, 0.7859, 26.49, 0.7973, 30.91, 0.9144, 3.58],
        [28.86, 0.7879, 26.68, 0.8025, 30.99, 0.9162, 8.72],
        [null, null, null, null, null, null, 23.74]
      ]
    },
    IX: {
      2: [
        [33.84, 0.9200, 32.72, 0.9331, 38.79, 0.9775],
        [33.90, 0.9200, 32.72, 0.9336, 39.09, 0.9781]
      ],
      3: [
        [30.62, 0.8469, 28.82, 0.8642, 34.07, 0.9485],
        [30.60, 0.8464, 28.82, 0.8651, 34.27, 0.9491]
      ],
      4: [
        [28.86, 0.7879, 26.68, 0.8025, 30.99, 0.9162],
        [28.85, 0.7881, 26.68, 0.8030, 31.24, 0.9174]
      ]
    },
    X: {
      2: [
        [33.22, 0.9142, 30.94, 0.9154],
        [33.44, 0.9166, 31.62, 0.9228],
        [33.35, 0.9154, 31.33, 0.9199],
        [33.27, 0.9152, 31.09, 0.9181],
        [33.42, 0.9173, 31.69, 0.9255],
        [33.45, 0.9163, 31.54, 0.9223],
        [33.39, 0.9146, 31.35, 0.9199],
        [33.51, 0.9181, 31.80, 0.9265],
        [33.50, 0.9161, 31.75, 0.9241]
      ]
    }
  };

  // Figure 12, approximate PSNR (dB) from the vector bars for α = 1…32/255.
  // EPS panel 1: 21.663717 pt/dB, panel 2: 29.890110 pt/dB, relative to 0 dB.
  const attackModels = ['FDSR', 'FDSR + FDL', 'DeFiAN-s', 'MSRN', 'OISR-RK2'];
  const sources = ['EDSR_baseline', 'CARN'];
  const strength = [1, 2, 4, 8, 16, 32];
  const attack = [
    [
      [26.63, 25.53, 24.30, 23.18, 21.85, 19.78],
      [26.73, 25.83, 24.45, 22.83, 20.99, 18.77],
      [26.69, 25.81, 24.36, 22.33, 19.83, 16.93],
      [26.54, 25.47, 23.91, 22.07, 20.09, 17.91],
      [26.43, 25.06, 23.14, 21.09, 19.22, 17.25]
    ],
    [
      [27.70, 27.58, 27.23, 26.36, 24.41, 21.04],
      [27.59, 27.48, 27.19, 26.45, 24.69, 21.29],
      [27.53, 27.42, 27.13, 26.37, 24.60, 21.30],
      [27.55, 27.42, 27.07, 26.23, 24.45, 21.26],
      [27.59, 27.47, 27.11, 26.28, 24.43, 21.01]
    ]
  ];

  // Figure 10, approximate Urban100 ×2 PSNR, sampled every 10 epochs.
  // EPS 86.774229 pt = 28 dB, 72.434486 pt/dB. Store in Table X order.
  const curves = [
    [27.67, 28.09, 28.65, 29.05, 29.34, 29.52, 29.61, 29.78, 29.89, 29.93, 30.07, 30.14, 30.24, 30.33, 30.36, 30.37, 30.43, 30.47, 30.47, 30.53, 30.55, 30.59, 30.61, 30.62, 30.58, 30.61, 30.62, 30.62, 30.66, 30.71, 30.67, 30.71, 30.69, 30.70, 30.74, 30.74, 30.71, 30.78, 30.73, 30.74, 30.80, 30.80, 30.80, 30.82, 30.79, 30.80, 30.84, 30.79, 30.81, 30.84, 30.83, 30.83, 30.84, 30.84, 30.85, 30.85, 30.87, 30.82, 30.87, 30.86, 30.89, 30.88, 30.88, 30.88, 30.89, 30.87, 30.88, 30.88, 30.90, 30.89, 30.89, 30.89, 30.91, 30.89, 30.91, 30.91, 30.91, 30.93, 30.91, 30.92, 30.92, 30.92, 30.92, 30.90, 30.91, 30.90, 30.91, 30.92, 30.92, 30.93, 30.91, 30.91, 30.93, 30.92, 30.92, 30.93, 30.93, 30.93, 30.94, 30.94],
    [29.02, 29.77, 30.11, 30.28, 30.37, 30.60, 30.63, 30.77, 30.85, 30.90, 30.93, 31.02, 31.02, 31.10, 31.10, 31.10, 31.13, 31.20, 31.19, 31.25, 31.28, 31.31, 31.34, 31.32, 31.36, 31.31, 31.36, 31.31, 31.35, 31.42, 31.35, 31.38, 31.34, 31.41, 31.42, 31.44, 31.43, 31.44, 31.42, 31.43, 31.51, 31.51, 31.48, 31.50, 31.51, 31.48, 31.50, 31.49, 31.51, 31.54, 31.54, 31.54, 31.53, 31.53, 31.56, 31.54, 31.56, 31.55, 31.57, 31.56, 31.60, 31.59, 31.58, 31.58, 31.61, 31.58, 31.59, 31.57, 31.59, 31.58, 31.59, 31.60, 31.61, 31.55, 31.60, 31.61, 31.60, 31.62, 31.60, 31.61, 31.62, 31.63, 31.60, 31.61, 31.62, 31.62, 31.61, 31.62, 31.61, 31.62, 31.59, 31.62, 31.62, 31.62, 31.62, 31.64, 31.63, 31.64, 31.61, 31.62],
    [28.23, 29.20, 29.57, 29.86, 30.07, 30.20, 30.31, 30.45, 30.53, 30.56, 30.65, 30.72, 30.73, 30.81, 30.82, 30.83, 30.90, 30.91, 30.89, 30.96, 30.98, 31.03, 31.04, 31.05, 31.05, 31.04, 31.05, 31.05, 31.08, 31.14, 31.08, 31.12, 31.11, 31.11, 31.13, 31.14, 31.15, 31.16, 31.15, 31.14, 31.20, 31.20, 31.20, 31.21, 31.18, 31.23, 31.23, 31.20, 31.21, 31.24, 31.22, 31.23, 31.25, 31.24, 31.24, 31.24, 31.27, 31.21, 31.26, 31.26, 31.29, 31.29, 31.28, 31.27, 31.30, 31.28, 31.29, 31.27, 31.29, 31.28, 31.29, 31.30, 31.30, 31.29, 31.30, 31.31, 31.30, 31.32, 31.30, 31.32, 31.32, 31.32, 31.31, 31.30, 31.31, 31.31, 31.30, 31.31, 31.32, 31.32, 31.29, 31.31, 31.33, 31.31, 31.31, 31.33, 31.32, 31.33, 31.33, 31.33],
    [27.87, 28.54, 29.01, 29.31, 29.65, 29.89, 29.97, 30.15, 30.18, 30.31, 30.41, 30.45, 30.51, 30.56, 30.59, 30.57, 30.67, 30.72, 30.72, 30.76, 30.74, 30.79, 30.79, 30.80, 30.80, 30.81, 30.84, 30.82, 30.86, 30.89, 30.84, 30.90, 30.88, 30.90, 30.91, 30.93, 30.92, 30.92, 30.91, 30.91, 30.97, 30.97, 30.94, 30.96, 30.94, 30.99, 31.01, 30.96, 30.96, 31.00, 30.99, 31.00, 30.99, 31.00, 31.00, 31.02, 31.04, 30.99, 31.02, 31.02, 31.04, 31.04, 31.03, 31.04, 31.04, 31.04, 31.04, 31.04, 31.05, 31.04, 31.03, 31.05, 31.07, 31.05, 31.07, 31.07, 31.07, 31.08, 31.07, 31.06, 31.08, 31.07, 31.07, 31.05, 31.07, 31.07, 31.07, 31.08, 31.08, 31.09, 31.07, 31.06, 31.08, 31.07, 31.09, 31.08, 31.09, 31.09, 31.09, 31.09],
    [29.24, 29.58, 30.03, 30.28, 30.43, 30.60, 30.68, 29.92, 30.89, 30.88, 31.00, 30.97, 31.11, 31.12, 31.13, 31.12, 30.76, 31.26, 31.24, 31.33, 31.38, 31.34, 31.37, 31.38, 31.39, 31.32, 31.45, 31.36, 31.40, 31.46, 31.49, 31.46, 31.51, 31.50, 31.52, 31.51, 31.49, 31.55, 31.53, 31.57, 31.56, 31.56, 31.55, 31.60, 31.54, 31.55, 31.60, 31.56, 31.60, 31.56, 31.62, 31.64, 31.63, 31.61, 31.58, 31.54, 31.65, 31.65, 31.59, 31.62, 31.66, 31.66, 31.65, 31.67, 31.67, 31.67, 31.67, 31.66, 31.68, 31.64, 31.67, 31.67, 31.67, 31.66, 31.65, 31.69, 31.69, 31.68, 31.70, 31.68, 31.69, 31.65, 31.68, 31.68, 31.69, 31.69, 31.67, 31.69, 31.69, 31.68, 31.68, 31.69, 31.69, 31.69, 31.71, 31.68, 31.70, 31.72, 31.70, 31.69],
    [28.42, 29.18, 29.74, 30.01, 30.13, 30.35, 30.33, 30.50, 30.58, 30.52, 30.67, 30.76, 30.79, 30.84, 30.85, 30.88, 30.97, 30.99, 31.00, 31.07, 31.06, 31.11, 31.14, 31.15, 31.14, 31.16, 31.17, 31.16, 31.21, 31.25, 31.22, 31.26, 31.22, 31.26, 31.29, 31.30, 31.29, 31.32, 31.27, 31.32, 31.38, 31.37, 31.35, 31.38, 31.36, 31.39, 31.40, 31.38, 31.38, 31.42, 31.40, 31.41, 31.42, 31.42, 31.45, 31.42, 31.45, 31.42, 31.45, 31.45, 31.48, 31.48, 31.48, 31.46, 31.49, 31.47, 31.49, 31.47, 31.49, 31.48, 31.49, 31.50, 31.50, 31.48, 31.50, 31.51, 31.51, 31.52, 31.52, 31.51, 31.51, 31.53, 31.50, 31.50, 31.52, 31.52, 31.51, 31.51, 31.52, 31.53, 31.51, 31.52, 31.53, 31.53, 31.52, 31.54, 31.53, 31.55, 31.53, 31.54],
    [27.86, 28.79, 28.97, 29.51, 29.65, 29.97, 30.01, 30.24, 30.31, 30.31, 30.41, 30.45, 30.53, 30.60, 30.59, 30.61, 30.70, 30.78, 30.78, 30.80, 30.90, 30.88, 30.97, 30.98, 30.97, 30.99, 30.95, 30.99, 31.04, 31.08, 31.04, 31.06, 31.07, 31.05, 31.15, 31.20, 31.15, 31.19, 31.12, 31.16, 31.22, 31.19, 31.20, 31.19, 31.20, 31.23, 31.25, 31.22, 31.23, 31.25, 31.22, 31.24, 31.25, 31.25, 31.29, 31.25, 31.29, 31.20, 31.32, 31.28, 31.32, 31.32, 31.30, 31.32, 31.33, 31.29, 31.32, 31.28, 31.31, 31.31, 31.31, 31.30, 31.33, 31.32, 31.36, 31.32, 31.32, 31.32, 31.31, 31.34, 31.34, 31.34, 31.34, 31.31, 31.32, 31.33, 31.33, 31.32, 31.34, 31.35, 31.34, 31.32, 31.35, 31.34, 31.36, 31.37, 31.34, 31.35, 31.34, 31.35],
    [29.20, 29.89, 30.06, 30.21, 30.46, 30.51, 30.80, 30.87, 30.98, 30.94, 31.06, 31.16, 30.85, 31.29, 31.29, 31.34, 31.31, 31.31, 31.44, 31.46, 31.49, 31.53, 31.46, 31.57, 31.59, 31.65, 31.62, 31.63, 31.62, 31.59, 31.46, 31.63, 31.62, 31.59, 31.49, 31.65, 31.63, 31.61, 31.68, 31.67, 31.68, 31.70, 31.73, 31.69, 31.64, 31.68, 31.67, 31.71, 31.72, 31.70, 31.75, 31.73, 31.75, 31.79, 31.78, 31.82, 31.75, 31.78, 31.77, 31.77, 31.74, 31.73, 31.78, 31.79, 31.78, 31.73, 31.78, 31.76, 31.78, 31.79, 31.77, 31.81, 31.79, 31.79, 31.82, 31.75, 31.84, 31.76, 31.76, 31.75, 31.80, 31.79, 31.80, 31.73, 31.83, 31.84, 31.80, 31.83, 31.82, 31.82, 31.80, 31.82, 31.82, 31.81, 31.83, 31.83, 31.81, 31.79, 31.79, 31.80],
    [28.78, 29.37, 29.79, 30.00, 30.17, 30.38, 30.41, 30.59, 30.74, 30.65, 30.83, 30.88, 30.95, 31.01, 31.02, 31.06, 31.12, 31.16, 31.16, 31.20, 31.30, 31.32, 31.35, 31.35, 31.36, 31.36, 31.39, 31.39, 31.41, 31.46, 31.41, 31.43, 31.42, 31.48, 31.49, 31.52, 31.48, 31.53, 31.52, 31.51, 31.58, 31.57, 31.57, 31.58, 31.58, 31.58, 31.61, 31.60, 31.61, 31.63, 31.61, 31.63, 31.63, 31.63, 31.64, 31.65, 31.66, 31.64, 31.67, 31.65, 31.69, 31.70, 31.69, 31.69, 31.71, 31.71, 31.71, 31.68, 31.71, 31.69, 31.71, 31.72, 31.72, 31.71, 31.73, 31.73, 31.72, 31.71, 31.73, 31.72, 31.73, 31.74, 31.73, 31.73, 31.74, 31.75, 31.73, 31.74, 31.74, 31.76, 31.74, 31.76, 31.76, 31.74, 31.76, 31.76, 31.76, 31.77, 31.75, 31.75]
  ];

  let root, language;
  const tr = (zh, en) => language === 'zh' ? zh : en;
  const models = ['Bicubic', 'CARN', 'MSRN', 'OISR-RK2', 'LatticeNet', 'DeFiAN-s', 'FMEN', 'TSAN', 'FDSR + FDL', 'FDSR'];
  const datasets = ['Set5', 'Set14', 'BSDS100', 'Urban100', 'Manga109'];
  const metrics = ['PSNR', 'SSIM'];
  const labels = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  const datasetsByTable = {I: datasets, II: datasets.slice(0, 3), IV: ['Set5', 'BSDS100'], X: ['Set14', 'Urban100']};
  const tableSets = id => datasetsByTable[id] || ['Set14', 'Urban100', 'Manga109'];
  const tableMetrics = id => id === 'II' ? ['PSNR'] : metrics;
  const tableColumns = {I: ['Params', 'FLOPs'], IV: ['Params', 'FLOPs'], VIII: ['Params']};
  const state = {
    bench: {table: 'I', scale: 4, set: 3, metric: 0, reference: 0},
    ablation: {table: 'II', scale: 4, set: 0, metric: 0, filter: 2},
    robust: {source: 0, point: 3, highlight: -1}
  };
  const tableTitle = id => tr(`表 ${id}`, `Table ${id}`);
  const topicNames = () => tr(
    ['模块组合', '分频滤波器', '上采样位置', '插值方式', '位移卷积', '重建模块', '频段数量', '重建顺序', '分频损失'],
    ['Core modules', 'Band filters', 'Upsampling', 'Interpolation', 'Shift kernels', 'Reconstruction', 'Band count', 'Band order', 'Frequency loss']
  );
  const filters = () => tr(['理想', '巴特沃斯', '高斯'], ['Ideal', 'Butterworth', 'Gaussian']);
  const losses = ['L1', 'L2', 'L1 Charbonnier'];
  function methods(id) {
    switch (id) {
      case 'I': return models;
      case 'II': return tr(['仅分步重建', '分步 + FDM', '分步 + FDM + DGM'], ['Step only', 'Step + FDM', 'Step + FDM + DGM']);
      case 'III': return filters();
      case 'IV': return tr(['预上采样', '后上采样 (DGM)'], ['Pre-upsampling', 'Post (DGM)']);
      case 'V': return tr(['最近邻', '双线性', '双三次'], ['Nearest', 'Bilinear', 'Bicubic']);
      case 'VI': return ['Conv', 'NConv-C=1', 'NConv-conv', tr('固定权重', 'Fixed weights')];
      case 'VII': return ['4× Conv', 'RK-2', 'DeFiAM', 'FDSR ReM'];
      case 'VIII': return [2, 4, 8, 16, 32, 64].map(q => 'q = ' + q);
      case 'IX': return tr(['低频 → 高频', '高频 → 低频'], ['Low → High', 'High → Low']);
      case 'X': return filters().flatMap(f => losses.map(l => `${f} · ${l}`));
    }
  }

  function explanation(id) {
    switch (id) {
      case 'II': return tr(
        ['把任务拆成几步，就够了吗？', '只把通道分组，网络并不知道每组该学什么。先按频率分工（FDM），再提供不同位置的像素信息（DGM），三个测试集的分数都逐步提高。这里用 8 个频段和四层卷积。'],
        ['Is splitting the work enough?', 'Splitting channels alone gives each step no clear job. Separating frequencies (FDM), then supplying shifted pixels (DGM), raised scores on all three datasets. This test used 8 bands and four convolution layers.']);
      case 'III': return tr(
        ['频段的边界，该切得多干脆？', '理想滤波器直接划定边界，能保留更多高频信号，但也可能在边缘产生波纹。在这组不加分频损失的实验中，它通常略占优势。'],
        ['How sharp should the cut be?', 'An ideal filter keeps more high-frequency detail at the cost of possible ripples along edges. It usually had a small lead here, without frequency division loss.']);
      case 'IV': {
        const [pre, post] = scores.IV[state.ablation.scale];
        const drop = (100 * (1 - post[5] / pre[5])).toFixed(1);
        return tr(
          ['在哪个尺寸上重建？', `输出同为 1280 × 720。用 DGM 把像素位置排进通道后，大部分计算可以在小图上完成。当前倍率下，参数从 ${pre[4].toFixed(2)}M 增至 ${post[4].toFixed(2)}M，计算量却减少了 ${drop}%。`],
          ['At what size should we reconstruct?', `At a fixed 1280 × 720 output, DGM packs pixel positions into channels so most processing stays on a smaller grid. Here, parameters rise from ${pre[4].toFixed(2)}M to ${post[4].toFixed(2)}M while FLOPs drop by ${drop}%.`]);
      }
      case 'V': return tr(
        ['像素之间，填什么？', '最近邻直接复制旁边的像素。双三次插值参考更大范围的邻居，让边缘过渡更平滑，在这组实验的三个倍率下均领先。'],
        ['What goes between pixels?', 'Nearest-neighbour interpolation copies the closest pixel. Bicubic interpolation uses a wider neighbourhood to smooth edges and led at all three scales in this test.']);
      case 'VI': return tr(
        ['为什么固定卷积权重？', '普通卷积在 ×4 时得分更高。固定权重的好处是每个像素的去向很明确，用子像素层可以无损地还原这一步的排列。'],
        ['Why use fixed weights?', 'Standard convolution scored higher at ×4. Fixed weights make each pixel traceable and let the subpixel layer invert this rearrangement exactly.']);
      case 'VII': return tr(
        ['每一步，怎样找到有用的细节？', 'FDSR 的重建模块汇集不同深度的特征，再用注意力选择重点。它在 Set14 和 Urban100 上领先，漫画图像上 DeFiAM 也有优势。'],
        ['How does each step pick out detail?', 'FDSR combines features from different depths and uses attention to focus on useful signals. It led on Set14 and Urban100. DeFiAM won some Manga109 tests.']);
      case 'VIII': return tr(
        ['为什么选 32 个频段？', '频段越多，模型越大。32 段在 ×3 和 ×4 的已测配置中得分最高。增加到 64 段，×2 有时仍有收益，×4 训练则耗尽了显存。'],
        ['Why 32 bands?', 'More bands mean a larger model. 32 bands led the reported ×3 and ×4 runs. At 64 there were still some gains at ×2, but ×4 training ran out of GPU memory.']);
      case 'IX': return tr(
        ['先画纹理，还是先铺底色？', '先处理高频，后面的步骤还有机会调整细节。Manga109 在三个倍率下都受益，Urban100 的 PSNR 则在两种顺序下完全持平。'],
        ['Texture first or broad tones first?', 'Starting with fine detail leaves later steps room to refine it. Manga109 improved at all three scales. Urban100 PSNR stayed the same in both directions.']);
      case 'X': return tr(
        ['给每个频段单独打分，怎么打？', '每一步都和原图的对应频段比较。实验交叉测试三种滤波器与三种误差算法，在两个测试集上，高斯滤波器搭配 L2 损失的得分最高。'],
        ['How do we grade individual bands?', 'Each step is checked against the matching band of the reference image. Across nine combinations of filter and loss, Gaussian filtering with L2 scored highest on both datasets.']);
    }
  }

  function heading(label, title, lead) {
    return `<div class="fd-kicker" lang="en">${label}</div><h2 class="fd-heading">${title}</h2>
      <p class="fd-lead">${lead}</p>`;
  }
  const options = labels => labels.map((name, i) => [i, name]);
  function group(key, label, values, selected, cls = '') {
    return `<div class="rs-group ${cls}" role="group" aria-label="${label}">${values.map(([value, name]) =>
      `<button type="button" data-rs-key="${key}" data-rs-value="${value}" aria-pressed="${value === selected}">${name}</button>`).join('')}</div>`;
  }
  function select(key, label, values, selected, cls = '') {
    return `<label class="rs-select ${cls}"><select data-rs-key="${key}" aria-label="${label}">${values.map(([value, name, disabled]) =>
      `<option value="${value}"${selected === value ? ' selected' : ''}${disabled ? ' disabled' : ''}>${name}</option>`).join('')}</select></label>`;
  }
  function controls(config) {
    const {table, scale, set, metric} = config;
    const scales = Object.keys(scores[table]).map(s => [+s, `×${s}`]);
    const types = tableMetrics(table);
    return `<div class="rs-controls">
      ${scales.length > 1 ? group('scale', tr('放大倍率', 'Scale'), scales, scale) : '<span class="rs-single">×2</span>'}
      ${select('set', tr('测试集', 'Dataset'), options(tableSets(table)), set)}
      ${types.length > 1 ? group('metric', tr('指标', 'Metric'), options(types), metric) : '<span class="rs-single">PSNR</span>'}
    </div>`;
  }
  const format = (value, metric) => value == null ? '—' : value.toFixed(metric === 1 ? 4 : 2);
  const unit = metric => metric === 0 ? ' dB' : '';
  function readScores(config) {
    const {table, scale, set, metric} = config;
    const offset = set * tableMetrics(table).length + metric;
    return scores[table][scale].map(row => row[offset]);
  }

  // A labeled local axis makes small differences readable without implying
  // a zero-based bar length. Missing values are never included in the domain.
  function dotPlot(config) {
    const {table, metric, reference} = config;
    const names = methods(table);
    const values = readScores(config);
    const valid = values.filter(v => v != null);
    const min = Math.min(...valid), max = Math.max(...valid);
    const tick = value => format(value, metric);
    const position = value => max === min ? 50 : (value - min) * 100 / (max - min);
    const entries = values.map((value, i) => ({value, i}));
    if (table === 'I') entries.sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
    return `<div class="rs-plot${table === 'X' ? ' rs-plot-wide' : ''}">
      <div class="rs-axis"><span>${metrics[metric]}${unit(metric)}</span>
        <span>${min === max ? tr('同分', 'Tie') : `<span>${tick(min)}</span><span>${tick(max)}</span>`}</span><span>${tr('得分', 'Score')}</span></div>
      ${entries.map(({value, i}) => {
        const style = table === 'I' ? (i === 9 ? 'rs-best' : i === reference ? 'rs-ref' : '') : value === max ? 'rs-best' : '';
        return `<div class="rs-dot-row ${style}"><span>${names[i]}</span>
          <span class="rs-track" aria-hidden="true">${value == null ? '' : `<i style="left:${position(value)}%"></i>`}</span>
          <strong>${tick(value)}</strong></div>`;
      }).join('')}
    </div>`;
  }

  function tableScroll(caption, columns, rows) {
    return `<div tabindex="0" role="region" aria-label="${caption}" class="rs-scroll">
      <table aria-label="${caption}"><thead><tr>${columns.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(row => `<tr><th scope="row">${row[0]}</th>${row.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function fullTable(id) {
    const sets = tableSets(id), types = tableMetrics(id), names = methods(id);
    const extra = tableColumns[id] || [];
    const caption = `${tableTitle(id)} · ${tr('全部数据', 'Full results')} · ${types.join(' / ')}`;
    const columns = [id === 'I' ? tr('模型', 'Model') : tr('配置', 'Setting'), tr('倍率', 'Scale'), ...extra, ...sets];
    const rows = Object.entries(scores[id]).flatMap(([scale, data]) => data.map((row, i) => {
      const resource = extra.map((c, index) => {
        const value = row[sets.length * types.length + index];
        return value == null ? '—' : value.toFixed(c === 'FLOPs' && id === 'I' ? 1 : 2) + (c === 'Params' ? 'M' : 'G');
      });
      const pairs = sets.map((_, j) => {
        const start = j * types.length;
        if (row[start] == null) return '—';
        return types.map((_, k) => format(row[start + k], k)).join(' / ');
      });
      return [names[i], `×${scale}`, ...resource, ...pairs];
    }));
    return `<details class="rs-details" data-rs-detail="scores"><summary>${caption}</summary>
      <p class="rs-note">${tr('PSNR 的单位为 dB，破折号表示未报告。', 'PSNR in dB. Dashes mark unreported results.')}
      ${id === 'I' ? tr('FDSR + FDL 表示加入分频损失的版本。模型在 DIV2K 上训练，测试时使用自集成，按放大倍率裁去图像边缘后在亮度通道上计算指标。计算量对应 480 × 360 输出。', 'FDSR + FDL uses frequency division loss. The model was trained on DIV2K. Scores use self-ensemble and the luminance channel after cropping a border equal to the scale. FLOPs use 480 × 360 output.') : ''}
      ${id === 'IV' ? tr('计算量对应 1280 × 720 输出。', 'FLOPs use 1280 × 720 output.') : ''}
      ${extra.length ? tr('M 表示百万参数。', 'M denotes millions of parameters.') : ''}
      ${extra.length > 1 ? tr('G 表示十亿次浮点运算。', 'G denotes billions of floating-point operations.') : ''}</p>
      ${tableScroll(caption, columns, rows)}</details>`;
  }

  function benchmarks() {
    const config = state.bench;
    const {set, metric, scale, reference} = config;
    const values = readScores(config);
    const difference = values[9] - values[reference];
    const sign = difference > 0 ? '+' : difference < 0 ? '−' : '';
    const gain = sign + format(Math.abs(difference), metric);
    const refs = models.slice(0, -1).map((name, i) => [i, name, values[i] == null]);
    return `${heading('06 / BENCHMARKS',
      tr('放大之后，离原图有多近？', 'How close is the result to the original?'),
      tr('把重建图与高清原图逐一对照。在论文报告的结果中，放大 3 倍和 4 倍时，FDSR 在五个测试集上的两项指标都排第一。',
        'We compared each reconstruction with its high-resolution reference. At 3× and 4×, FDSR led both metrics on all five datasets among the results reported in the paper.'))}
      <div class="rs-box rs-bench">
        <div class="rs-controls-bar">${controls(config)}
          <span class="rs-note">${tr('表 I · 分数越高越好', 'Table I · Higher is better')}</span></div>
        <div class="rs-bench-grid">
          <div class="rs-stat">
            <div class="rs-eyebrow">${datasets[set]} ×${scale} &nbsp; / &nbsp; ${metrics[metric]}</div>
            <div class="rs-delta" aria-live="polite">${gain}<small>${unit(metric)}</small></div>
            <div class="rs-compare">FDSR <span>vs.</span>${select('reference', tr('对比方法', 'Comparison method'), refs, reference)}</div>
            <p>${metric === 0
              ? tr('PSNR 衡量像素误差，分数越高，误差越小。试着换一种放大方法，看看差距有多大。', 'PSNR measures pixel accuracy. A higher score means smaller errors. Change the comparison method to explore the gap.')
              : tr('SSIM 衡量亮度、对比度和局部结构的相似程度，越接近 1 越好。', 'SSIM compares brightness, contrast and local structure. A score closer to 1 means a closer match.')}</p>
            <div class="rs-resources"><span>${tr('FDSR 参数量', 'FDSR parameters')} <b>${scores.I[scale][9][10].toFixed(2)}M</b></span>
              <span>FLOPs <b>${scores.I[scale][9][11].toFixed(1)}G</b></span></div>
          </div>
          ${dotPlot(config)}
        </div>
        ${fullTable('I')}
      </div>`;
  }

  const palette = ['#bc9aff', '#84e1ff', '#ffd19c', '#99e4bf', '#ef9ec3'];
  const dash = ['', '', '8 4', '3 4', '12 4 2 4'];
  function lineChart(lines, ticks, start, end, point = -1, highlight = -1) {
    const y = value => (end - value) * 100 / (end - start);
    const intervals = point === -1 ? 5 : 4;
    const count = lines[0].length;
    const x = i => 100 * i / (count - 1);
    const path = (line, i) => `<polyline vector-effect="non-scaling-stroke" stroke="${palette[i]}"
      stroke-width="${highlight === i ? 3.5 : i < 2 ? 2.6 : 1.8}" stroke-dasharray="${dash[i] || 'none'}"
      opacity="${highlight === -1 || highlight === i ? 1 : .23}"
      points="${line.map((v, j) => `${x(j).toFixed(3)},${y(v).toFixed(3)}`).join(' ')}" />`;
    const lineOrder = lines.map((_, i) => i).reverse().filter(i => i !== highlight);
    if (highlight !== -1) lineOrder.push(highlight);
    return `<div class="rs-lines">
      <div class="rs-graph" aria-hidden="true">
        ${Array.from({length: intervals + 1}, (_, i) => `<div class="rs-rule" style="top:${i * 100 / intervals}%"><span>${end - i * (end - start) / intervals}</span></div>`).join('')}
        <svg viewBox="0 0 100 100" fill="none" preserveAspectRatio="none">${lineOrder.map(i => path(lines[i], i)).join('')}</svg>
        ${point === -1 ? '' : `<span class="rs-cursor" style="left:${x(point)}%"></span>
          ${lineOrder.map(i => `<i style="left:${x(point)}%;top:${y(lines[i][point])}%;color:${palette[i]}"></i>`).join('')}`}
      </div>
      ${point === -1 ? `<div class="rs-epochs">${ticks.map(t => `<span style="left:${x(t / 10 - 1)}%">${t}</span>`).join('')}</div>` :
        group('point', tr('扰动强度分子', 'Perturbation numerator'), options(ticks), point, 'rs-ticks')}
    </div>`;
  }
  function convergence() {
    const {filter} = state.ablation;
    const lines = curves.slice(filter * 3, filter * 3 + 3);
    return `<details class="rs-details" data-rs-detail="curves">
      <summary>${tr('图 10 · 训练过程中的分数变化', 'Figure 10 · Quality during training')}</summary>
      <div class="rs-controls-bar">${select('filter', tr('滤波器', 'Filter'), options(filters()), filter)}
        <div class="rs-note">Urban100 ×2 &nbsp; / &nbsp; PSNR (dB)</div></div>
      ${lineChart(lines, [10, 200, 400, 600, 800, 1000], 27, 32)}
      <div class="rs-key">${losses.map((s, i) => `<span style="color:${palette[i]}">${s}</span>`).join('')}</div>
      <p class="rs-note">${tr('横轴为训练轮数，每 10 轮测试一次。曲线按原图矢量坐标估读。', 'The horizontal axis shows training epochs. Scores were evaluated every 10 epochs and digitised from the original plot.')}</p>
      </details>`;
  }
  function ablations() {
    const config = state.ablation;
    const id = config.table;
    const [question, summary] = explanation(id);
    const topics = topicNames().map((name, i) => [labels[i + 1], name]);
    const topicLabel = tr('实验主题', 'Experiment');
    return `${heading('07 / ABLATIONS',
      tr('拆开网络，看每一步的作用。', 'What does each part contribute?'),
      tr('拿掉一个模块，换一种计算方式，再用同样的照片测试。这里有九组对照实验，每组内的配置可以直接比较。',
        'Remove a module or change one design choice, then try the same images again. Compare settings within each of nine controlled studies.'))}
      <div class="rs-study">
        ${group('table', topicLabel, topics.map(([id, name]) => [id, `<span>${id}</span>${name}`]), id, 'rs-topics')}
        ${select('table', topicLabel, topics.map(([id, name]) => [id, `${id} · ${name}`]), id, 'rs-compact')}
        <div class="rs-box rs-experiment">
          <div class="rs-eyebrow">${tableTitle(id)} &nbsp; / &nbsp; ${topicNames()[labels.indexOf(id) - 1]}</div>
          <h3>${question}</h3><p>${summary}</p>
          ${controls(config)}
          ${dotPlot(config)}
          <p class="rs-note">${tr('紫色标出本组最高分，包括并列。', 'Violet marks the highest score, including ties.')}</p>
          ${id === 'X' ? convergence() : ''}
          ${fullTable(id)}
        </div>
      </div>`;
  }
  function robustness() {
    const {source, point, highlight} = state.robust;
    const lines = attack[source];
    const delta = lines[1][point] - lines[0][point];
    const gap = `${delta > 0 ? '+' : '−'}${Math.abs(delta).toFixed(2)} dB`;
    const rows = attack.flatMap((chart, i) => chart.map((line, j) =>
      [attackModels[j], sources[i], ...line.map(n => n.toFixed(2))]));
    const caption = tr('图 12 · 两组扰动下的 PSNR 估读值（dB）', 'Figure 12 · Estimated PSNR for both sources (dB)');
    return `${heading('08 / ROBUSTNESS',
      tr('肉眼难察觉的变化，模型扛得住吗？', 'What if the input changes ever so slightly?'),
      tr('研究者针对另一个模型给图片加上微小扰动，再用同一批图片测试五种方法。沿横轴增大扰动，观察哪种方法还能保持较高的重建质量。',
        'Small changes designed to confuse one model can affect others too. Five methods were tested on the same altered images. Increase the perturbation to see which retains more detail.'))}
      <div class="rs-box rs-robust">
        <div class="rs-controls-bar">
          <div class="rs-controls"><span class="rs-note">${tr('扰动来源', 'Source model')}</span>
            ${group('source', tr('扰动来源', 'Source model'), options(sources), source)}</div>
          <div class="rs-note">BSDS100 ×4 &nbsp; / &nbsp; PSNR (dB)</div>
        </div>
        <div class="rs-robust-grid">
          <div>${lineChart(lines, strength, source === 0 ? 16 : 20, 28, point, highlight)}
            <div class="rs-x-label">${tr('扰动强度 α（数值 ÷ 255）', 'Perturbation α (value ÷ 255)')}</div></div>
          <div class="rs-legend">
            <div class="rs-caption"><b>α = ${strength[point]}/255</b><span>${tr('选择曲线', 'Trace a line')}</span></div>
            ${group('highlight', tr('高亮模型', 'Highlight a model'), attackModels.map((name, i) => [i,
              `<span><i style="background:${palette[i]}"></i>${name}</span><b>${lines[i][point].toFixed(2)}</b>`]), highlight, 'rs-models')}
          </div>
        </div>
        <div class="rs-verdict"><div><span class="rs-eyebrow">FDL &nbsp; / &nbsp; Δ PSNR</span>
          <strong aria-live="polite">≈ ${gap}</strong></div>
          <p>${source === 0
            ? tr('对 EDSR_baseline 生成的扰动，加入分频损失的 FDSR 在前三档得分更高，后三档则由普通 FDSR 领先。', 'On images perturbed for EDSR_baseline, FDSR with frequency division loss scored higher at the three weaker levels. Standard FDSR led at the three stronger levels.')
            : tr('改用 CARN 生成扰动，两种版本的相对表现反过来。分频损失在后三档更有利，最高强度下与 DeFiAN-s 得分接近。', 'For CARN the pattern reverses. Frequency division loss helps at the three stronger levels. At the largest perturbation its score is close to DeFiAN-s.')}</p></div>
        <p class="rs-note">${tr('图 12 · 数值由原图柱高估读，差值为加入分频损失前后的变化。部分强度下的排序与论文文字概述有差异，此处按图例呈现。', 'Figure 12 · Values are estimates from bar heights. Δ shows the change after adding FDL. Where the plot and prose differ at individual strengths, the plot legend is used.')}</p>
        <details class="rs-details" data-rs-detail="robustness"><summary>${caption}</summary>
          ${tableScroll(caption, [tr('模型', 'Model'), tr('扰动来源', 'Source'), ...strength.map(a => `${a}/255`)], rows)}
        </details></div>`;
  }

  const renderers = {bench: benchmarks, ablation: ablations, robust: robustness};
  function render(section) {
    const open = Array.from(section.querySelectorAll('details[open]'), el => el.dataset.rsDetail);
    section.innerHTML = renderers[section.dataset.rsSection]();
    for (const el of section.querySelectorAll('details')) el.open = open.includes(el.dataset.rsDetail);
  }
  function update(input) {
    const section = input.closest('[data-rs-section]');
    const config = state[section.dataset.rsSection];
    const {rsKey: key, rsValue} = input.dataset;
    const value = rsValue ?? input.value;
    if (key === 'table') {
      const previous = tableSets(config.table)[config.set];
      config.table = value;
      if (!scores[value][config.scale]) config.scale = +Object.keys(scores[value])[0];
      config.set = Math.max(0, tableSets(value).indexOf(previous));
      if (config.metric >= tableMetrics(value).length) config.metric = 0;
    } else {
      config[key] = key === 'highlight' && config[key] === +value ? -1 : +value;
    }
    if (config === state.bench && readScores(config)[config.reference] == null) config.reference = 0;
    render(section);
    const selector = rsValue == null ? `select[data-rs-key="${key}"]` : `button[data-rs-key="${key}"][data-rs-value="${value}"]`;
    section.querySelector(selector)?.focus({preventScroll: true});
  }
  function onClick(event) {
    const button = event.target.closest('button[data-rs-key]');
    if (button) update(button);
  }
  function onChange(event) {
    if (event.target.matches('select[data-rs-key]')) update(event.target);
  }
  function setLanguage(lang) {
    language = lang;
    root?.querySelectorAll('[data-rs-section]').forEach(render);
  }
  function mount(element, lang) {
    root = element;
    root.innerHTML = `<div class="wrap rs-section" data-rs-section="bench"></div>
      <section class="wrap rs-section" data-rs-section="ablation" id="analysis"></section>
      <section class="wrap rs-section" data-rs-section="robust" id="robustness"></section>`;
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    setLanguage(lang);
  }
  // Carry an example through to the corresponding dataset average in Table I.
  function showBenchmark(dataset, scale) {
    const set = datasets.indexOf(dataset);
    if (set < 0 || !scores.I[scale]) return;
    Object.assign(state.bench, {scale, set, metric: 0, reference: 0});
    render(root.querySelector('[data-rs-section="bench"]'));
  }
  window.FDSRResearch = {mount, setLanguage, showBenchmark};
})();
