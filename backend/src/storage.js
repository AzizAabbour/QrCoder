import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export const storage = {
  getUploadDir() {
    return UPLOADS_DIR;
  },

  getFilePath(storageKey) {
    return path.join(UPLOADS_DIR, path.basename(storageKey));
  },

  deleteFile(storageKey) {
    const target = this.getFilePath(storageKey);
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
  },
};
