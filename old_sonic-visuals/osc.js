// 最小限のOSC受信（文字列・整数・小数のみ）
const dgram = require('node:dgram');

function parse(buf) {
  let p = 0;
  const str = () => {
    const end = buf.indexOf(0, p);
    if (end < 0) throw new Error('壊れたOSCメッセージ');
    const s = buf.toString('utf8', p, end);
    p = (end + 4) & ~3;
    return s;
  };
  const address = str();
  if (address === '#bundle') {
    p = 16;
    const out = [];
    while (p + 4 <= buf.length) {
      const n = buf.readInt32BE(p);
      if (n <= 0) break;
      out.push(...parse(buf.subarray(p + 4, p + 4 + n)));
      p += 4 + n;
    }
    return out;
  }
  const args = [];
  for (const t of p < buf.length ? str().slice(1) : '') {
    if (t === 's' || t === 'S') args.push(str());
    else if (t === 'i') { args.push(buf.readInt32BE(p)); p += 4; }
    else if (t === 'f') { args.push(buf.readFloatBE(p)); p += 4; }
    else if (t === 'd') { args.push(buf.readDoubleBE(p)); p += 8; }
    else if (t === 'h') { args.push(Number(buf.readBigInt64BE(p))); p += 8; }
    else break;
  }
  return [{ address, args }];
}

// localhost がIPv4/IPv6どちらに解決されても届くよう、両方で待つ
function listen(port, onMessage, onError) {
  for (const [type, host] of [['udp4', '127.0.0.1'], ['udp6', '::1']]) {
    const s = dgram.createSocket(type);
    s.on('message', (b) => { try { parse(b).forEach(onMessage); } catch (e) { console.warn(e.message); } });
    s.on('error', (e) => { s.close(); if (type === 'udp4') onError(e); });
    s.bind(port, host);
  }
}
module.exports = { parse, listen };
