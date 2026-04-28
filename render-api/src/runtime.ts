import { pathToFileURL } from 'node:url';
import path from 'node:path';

export function isDirectEntrypoint(metaUrl: string, argvPath = process.argv[1]): boolean {
  if (!argvPath) return false;
  return metaUrl === pathToFileURL(path.resolve(argvPath)).href;
}
