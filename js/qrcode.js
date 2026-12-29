/* ============================================================================
   Offline Zero-Dependency QR Code Generator (ISO/IEC 18004 Model 2, ECC-M)
   Supports UTF-8 Byte Mode up to Version 6 (106 bytes) -> clean crisp SVG
   ============================================================================ */
window.WaiterQR = (function () {
  // Version parameters for ECC Level M (single block for V1-V2, 2 blocks for V3-V6)
  // [version, size, totalDataCW, ecPerBlock, numBlocks, alignmentCoords]
  const VERSIONS = [
    null,
    { ver: 1, size: 21, dataCW: 16, ecPerBlock: 10, blocks: 1, align: [] },
    { ver: 2, size: 25, dataCW: 28, ecPerBlock: 16, blocks: 1, align: [6, 18] },
    { ver: 3, size: 29, dataCW: 44, ecPerBlock: 26, blocks: 1, align: [6, 22] },
    { ver: 4, size: 33, dataCW: 64, ecPerBlock: 18, blocks: 2, align: [6, 26] },
    { ver: 5, size: 37, dataCW: 86, ecPerBlock: 24, blocks: 2, align: [6, 30] },
    { ver: 6, size: 41, dataCW: 108, ecPerBlock: 16, blocks: 4, align: [6, 34] }
  ];

  // GF(256) exp/log tables with primitive polynomial 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      for (let j = 0; j < ecLen - 1; j++) res[j] = res[j + 1];
      res[ecLen - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecLen; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return Array.from(res);
  }

  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return bytes;
  }

  function buildCodewords(bytes, cfg) {
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    // Byte mode indicator 0100 + 8-bit length (for V1-V9)
    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    bytes.forEach((b) => pushBits(b, 8));

    const maxBits = cfg.dataCW * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
      data.push(byte);
    }
    const PAD = [0xec, 0x11];
    let padIdx = 0;
    while (data.length < cfg.dataCW) {
      data.push(PAD[padIdx & 1]);
      padIdx++;
    }

    // Split into equal blocks (V1-V6 ECC-M all divide evenly!)
    const blockLen = cfg.dataCW / cfg.blocks;
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < cfg.blocks; b++) {
      const slice = data.slice(b * blockLen, (b + 1) * blockLen);
      dataBlocks.push(slice);
      ecBlocks.push(rsRemainder(slice, cfg.ecPerBlock));
    }

    const out = [];
    for (let i = 0; i < blockLen; i++) {
      for (let b = 0; b < cfg.blocks; b++) out.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < cfg.ecPerBlock; i++) {
      for (let b = 0; b < cfg.blocks; b++) out.push(ecBlocks[b][i]);
    }
    return out;
  }

  function createMatrix(cfg) {
    const N = cfg.size;
    const mat = Array.from({ length: N }, () => new Int8Array(N)); // 0=unset, 1=light, 2=dark
    const isFunc = Array.from({ length: N }, () => new Uint8Array(N));

    const setFunc = (r, c, dark) => {
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      mat[r][c] = dark ? 2 : 1;
      isFunc[r][c] = 1;
    };

    const drawFinder = (tr, tc) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = tr + dr;
          const c = tc + dc;
          if (r < 0 || r >= N || c < 0 || c >= N) continue;
          const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
          const dark = dist !== 2 && dist !== 4;
          setFunc(r, c, dark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, N - 7);
    drawFinder(N - 7, 0);

    // Timing patterns
    for (let i = 8; i < N - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    const al = cfg.align;
    for (let i = 0; i < al.length; i++) {
      for (let j = 0; j < al.length; j++) {
        const cr = al[i];
        const cc = al[j];
        if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dist = Math.max(Math.abs(dr), Math.abs(dc));
            setFunc(cr + dr, cc + dc, dist !== 1);
          }
        }
      }
    }

    // Reserve format info strips + dark module
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        isFunc[8][i] = 1;
        isFunc[i][8] = 1;
      }
    }
    for (let i = N - 8; i < N; i++) {
      isFunc[8][i] = 1;
      isFunc[i][8] = 1;
    }
    setFunc(N - 8, 8, true);

    return { mat, isFunc };
  }

  function placeCodewords(mat, isFunc, codewords) {
    const N = mat.length;
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;

    for (let right = N - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < N; vert++) {
        const r = upward ? N - 1 - vert : vert;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (isFunc[r][c]) continue;
          let dark = false;
          if (bitIdx < totalBits) {
            dark = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          }
          mat[r][c] = dark ? 2 : 1;
        }
      }
      upward = !upward;
    }
  }

  function maskBit(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function computeFormatBits(eccBits, mask) {
    // ECC Level M = 00
    const data = (eccBits << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) {
      rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function applyFormatBits(mat, mask) {
    const N = mat.length;
    const bits = computeFormatBits(0b00, mask); // ECC Level M
    // Bit 0 is LSB, bit 14 is MSB
    const getBit = (i) => ((bits >>> i) & 1) === 1;

    // Around top-left finder
    for (let i = 0; i <= 5; i++) mat[i][8] = getBit(i) ? 2 : 1;
    mat[7][8] = getBit(6) ? 2 : 1;
    mat[8][8] = getBit(7) ? 2 : 1;
    mat[8][7] = getBit(8) ? 2 : 1;
    for (let i = 9; i < 15; i++) mat[8][14 - i] = getBit(i) ? 2 : 1;

    // Right of top-right & bottom of bottom-left
    for (let i = 0; i < 8; i++) mat[8][N - 1 - i] = getBit(i) ? 2 : 1;
    for (let i = 8; i < 15; i++) mat[N - 15 + i][8] = getBit(i) ? 2 : 1;
    mat[N - 8][8] = 2;
  }

  function penaltyScore(mat) {
    const N = mat.length;
    let penalty = 0;
    // Rule 1: adjacent modules in row/col
    for (let r = 0; r < N; r++) {
      let runVal = mat[r][0], runLen = 1;
      for (let c = 1; c < N; c++) {
        if (mat[r][c] === runVal) runLen++;
        else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runVal = mat[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    for (let c = 0; c < N; c++) {
      let runVal = mat[0][c], runLen = 1;
      for (let r = 1; r < N; r++) {
        if (mat[r][c] === runVal) runLen++;
        else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runVal = mat[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < N - 1; r++) {
      for (let c = 0; c < N - 1; c++) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) penalty += 3;
      }
    }
    // Rule 4: dark ratio
    let dark = 0;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (mat[r][c] === 2) dark++;
    const k = Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N));
    penalty += k * 10;
    return penalty;
  }

  function encodeMatrix(text) {
    const bytes = toUtf8Bytes(String(text || ''));
    let cfg = null;
    for (let v = 1; v < VERSIONS.length; v++) {
      if (bytes.length + 2 <= VERSIONS[v].dataCW) {
        cfg = VERSIONS[v];
        break;
      }
    }
    if (!cfg) throw new Error('Text too long for QR V1-V6');

    const codewords = buildCodewords(bytes, cfg);
    const { mat, isFunc } = createMatrix(cfg);
    placeCodewords(mat, isFunc, codewords);

    let bestMask = 0;
    let bestScore = Infinity;
    let bestMat = null;

    for (let m = 0; m < 8; m++) {
      const candidate = mat.map((row) => Int8Array.from(row));
      for (let r = 0; r < cfg.size; r++) {
        for (let c = 0; c < cfg.size; c++) {
          if (!isFunc[r][c] && maskBit(m, r, c)) {
            candidate[r][c] = candidate[r][c] === 2 ? 1 : 2;
          }
        }
      }
      applyFormatBits(candidate, m);
      const score = penaltyScore(candidate);
      if (score < bestScore) {
        bestScore = score;
        bestMask = m;
        bestMat = candidate;
      }
    }

    return { size: cfg.size, matrix: bestMat, mask: bestMask, version: cfg.ver };
  }

  function toSvg(text, pixelSize = 200) {
    const { size, matrix } = encodeMatrix(text);
    const quiet = 3;
    const dim = size + quiet * 2;
    let d = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c] === 2) {
          d += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="手机扫码访问二维码"><rect width="${dim}" height="${dim}" fill="#ffffff"/><path d="${d}" fill="#241914"/></svg>`;
  }

  return { encodeMatrix, toSvg };
})();
