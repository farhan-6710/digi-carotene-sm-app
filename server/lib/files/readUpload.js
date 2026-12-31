import express from "express";

export const MB = 1024 * 1024;

// An uploaded file is in memory until it is saved, and the server is small. So it takes only this many at the same time
const MAX_UPLOADS = 5;
let uploads = 0;

// Put this before a controller that gets a file: its bytes are then in req.body. maxBytes: the largest file it takes
export function readUpload(maxBytes) {
  const readBytes = express.raw({ type: () => true, limit: maxBytes });

  return (req, res, next) => {
    if (req.headers["content-length"] > maxBytes) {
      return res.status(413).json({ error: `The file can be at most ${maxBytes / MB} MB.` });
    }
    if (uploads >= MAX_UPLOADS) {
      return res.status(503).json({ error: "Several files are being uploaded right now. Try again in a moment." });
    }
    uploads += 1;
    res.on("close", () => {
      uploads -= 1;
    });
    readBytes(req, res, next);
  };
}

// True when a file with something in it arrived
export const hasBytes = (body) => Buffer.isBuffer(body) && body.length > 0;
