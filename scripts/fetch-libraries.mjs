#!/usr/bin/env node
// Checks out each library's docs at its pinned release tag and extracts that release's registry (spec "Phase 2").
// KINDUI_LIBRARY_<NAME>=<checkout> copies an unreleased local checkout instead, with its built registry.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
export const librariesDir = path.join(root, ".libraries");

export const tagFor = ({ tag, version }) => tag.replace("{version}", version);

export const parseSha256 = (line) => line.trim().split(/\s+/)[0];

export const overrideFor = (name, env = process.env) =>
  env[`KINDUI_LIBRARY_${name.toUpperCase().replaceAll("-", "_")}`];

export function checkInstalled(name, packageName, pinned, installed) {
  if (installed !== pinned) {
    throw new Error(
      `${name} is pinned to ${pinned} but ${packageName} ${installed} is installed; run npm install ${packageName}@${pinned}`,
    );
  }
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

const git = (args, cwd) =>
  execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

function checkout(library, target) {
  const url = `https://github.com/${library.repo}.git`;
  git(
    [
      "-c",
      "advice.detachedHead=false",
      "clone",
      "--quiet",
      "--depth",
      "1",
      "--filter=blob:none",
      "--sparse",
      "--branch",
      tagFor(library),
      url,
      target,
    ],
    root,
  );
  git(["sparse-checkout", "set", "--no-cone", ...library.paths.map((entry) => `/${entry}`)], target);
}

function addedPages(library, target) {
  const stableVersion = /^\d+\.\d+\.\d+$/;
  if (!stableVersion.test(library.version)) return [];
  const [prefix, suffix] = library.tag.split("{version}");
  const pattern = `refs/tags/${prefix}*${suffix}`;
  const refs = git(["ls-remote", "--tags", "--refs", "--sort=-version:refname", "origin", pattern], target);
  const tags = Array.from(refs.matchAll(/\trefs\/tags\/(.+)/g), ([, tag]) => tag).filter((tag) =>
    stableVersion.test(tag.slice(prefix.length, tag.length - suffix.length)),
  );
  const pinnedTag = tagFor(library);
  const index = tags.indexOf(pinnedTag);
  if (index === -1) throw new Error(`could not find stable release tag ${pinnedTag}`);
  const previous = tags[index + 1];
  if (!previous) return [];

  const previousRef = `refs/tags/${previous}`;
  git(["fetch", "--quiet", "--depth=1", "--no-tags", "--filter=blob:none", "origin", previousRef], target);
  const collection = `${library.docs}/content/docs/`;
  const markdown = [":(glob)**/*.md", ":(glob)**/*.mdx"];
  return git(
    ["diff", "--name-only", "-z", "--diff-filter=A", "-M", "FETCH_HEAD", "HEAD", "--", ...markdown],
    target,
  )
    .split("\0")
    .filter((file) => file.startsWith(collection))
    .map((file) => file.slice(collection.length));
}

async function extractRegistry(name, library, target) {
  const asset = `${name}-site-${library.version}.tar.gz`;
  const url = `https://github.com/${library.repo}/releases/download/${encodeURIComponent(tagFor(library))}/${asset}`;
  const [archive, sum] = await Promise.all([download(url), download(`${url}.sha256`)]);
  const expected = parseSha256(sum.toString());
  const actual = createHash("sha256").update(archive).digest("hex");
  if (actual !== expected) throw new Error(`${asset}: sha256 is ${actual}, the release says ${expected}`);
  const file = path.join(tmpdir(), asset);
  writeFileSync(file, archive);
  execFileSync("tar", ["-xzf", file, "-C", target, "r"]);
  rmSync(file);
}

function copyLocal(library, local, dir) {
  for (const entry of library.paths) {
    cpSync(path.join(local, entry), path.join(dir, "source", entry), { recursive: true });
  }
  cpSync(path.join(local, "artifacts/registry/r"), path.join(dir, "r"), { recursive: true });
}

async function fetchLibrary(name, library) {
  const dir = path.join(librariesDir, name);
  const pagesFile = path.join(dir, "added-pages.json");
  const local = overrideFor(name);
  if (local) {
    rmSync(dir, { recursive: true, force: true });
    copyLocal(library, path.resolve(local), dir);
    writeFileSync(pagesFile, "[]\n");
    console.log(`${name}: copied ${local}`);
    return;
  }
  const manifest = path.join(root, "node_modules", library.package, "package.json");
  if (!existsSync(manifest)) throw new Error(`${library.package} isn't installed; run npm ci`);
  checkInstalled(name, library.package, library.version, JSON.parse(readFileSync(manifest, "utf8")).version);
  // The whole entry, so editing its paths or repo refetches too.
  const stamp = path.join(dir, ".stamp");
  const pinned = JSON.stringify(library);
  if (existsSync(pagesFile) && existsSync(stamp) && readFileSync(stamp, "utf8") === pinned) return;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const source = path.join(dir, "source");
  checkout(library, source);
  writeFileSync(pagesFile, `${JSON.stringify(addedPages(library, source))}\n`);
  await extractRegistry(name, library, dir);
  writeFileSync(stamp, pinned);
  console.log(`${name}: ${tagFor(library)}`);
}

async function fetchLibraries() {
  const libraries = JSON.parse(readFileSync(path.join(root, "libraries.json"), "utf8"));
  for (const [name, library] of Object.entries(libraries)) {
    try {
      await fetchLibrary(name, library);
    } catch (error) {
      console.error(`${name}@${library.version}: ${error.message.split("\n")[0]}`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await fetchLibraries();
