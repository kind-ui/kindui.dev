// Agent UI 0.7.0 reads its examples from `process.cwd()`, which is this site's root here, not its docs app. Remove
// once a release passes the directory in (kind-ui/agent-ui#177). Runs a synchronous `read` as if from `dir`.
export function fromDirectory<T>(dir: string, read: () => T): T {
  const { cwd } = process;
  process.cwd = () => dir;
  try {
    return read();
  } finally {
    process.cwd = cwd;
  }
}
