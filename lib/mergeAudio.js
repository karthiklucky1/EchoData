export async function mergeAudioBlobs(blobs) {
  if (!blobs || blobs.length === 0) throw new Error('No audio to merge');
  if (blobs.length === 1) return blobs[0];

  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const decoded = await Promise.all(
    blobs.map(b => b.arrayBuffer().then(ab => audioCtx.decodeAudioData(ab)))
  );
  await audioCtx.close();

  const sampleRate = decoded[0].sampleRate;
  const numCh = Math.max(...decoded.map(b => b.numberOfChannels));
  const totalLen = decoded.reduce((s, b) => s + b.length, 0);

  const offCtx = new OfflineAudioContext(numCh, totalLen, sampleRate);
  let t = 0;
  for (const buf of decoded) {
    const src = offCtx.createBufferSource();
    src.buffer = buf;
    src.connect(offCtx.destination);
    src.start(t);
    t += buf.duration;
  }

  const rendered = await offCtx.startRendering();
  return bufferToWav(rendered);
}

function bufferToWav(buf) {
  const numCh = buf.numberOfChannels;
  const sr = buf.sampleRate;
  const dataLen = buf.length * numCh * 2;
  const ab = new ArrayBuffer(44 + dataLen);
  const v = new DataView(ab);
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));

  str(0, 'RIFF'); v.setUint32(4, 36 + dataLen, true);
  str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, numCh, true); v.setUint32(24, sr, true);
  v.setUint32(28, sr * numCh * 2, true); v.setUint16(32, numCh * 2, true);
  v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, dataLen, true);

  let offset = 44;
  for (let i = 0; i < buf.length; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const s = Math.max(-1, Math.min(1, buf.getChannelData(ch)[i]));
      v.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}
