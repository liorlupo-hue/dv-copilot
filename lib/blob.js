// Private Vercel Blob store (reviews and guarantee claims). JSON and small binary files.
function blobStore() {
  const b = require('@vercel/blob');
  const getRaw = async path => {
    const r = await b.get(path, { access: 'private', useCache: false }).catch(e => { if (e && e.name === 'BlobNotFoundError') return null; throw e; });
    if (!r || r.statusCode !== 200) return null;
    return r;
  };
  return {
    configured: () => Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    put: (path, obj) => b.put(path, JSON.stringify(obj), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }),
    get: async path => { const r = await getRaw(path); return r ? JSON.parse(await new Response(r.stream).text()) : null; },
    putFile: (path, buf, contentType) => b.put(path, buf, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType }),
    getFile: async path => { const r = await getRaw(path); return r ? { buf: Buffer.from(await new Response(r.stream).arrayBuffer()), type: (r.blob && r.blob.contentType) || r.contentType || 'application/octet-stream' } : null; },
    del: path => b.del(path).catch(() => {}),
    list: async prefix => (await b.list({ prefix, limit: 1000 })).blobs.map(x => x.pathname),
  };
}
module.exports = { blobStore };
