import { pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";

const rootDir = process.cwd();

export async function resolve(specifier, context, nextResolve) {
  let target = specifier;

  if (target.startsWith("@/")) {
    target = path.resolve(rootDir, target.slice(2));
  } else if (target.startsWith("./") || target.startsWith("../")) {
    if (context.parentURL) {
      const parentPath = new URL(context.parentURL).pathname.replace(/^\/([A-Z]:)/, "$1");
      target = path.resolve(path.dirname(parentPath), target);
    }
  }

  // If target looks like a local file path (not a node_modules package)
  if (target.startsWith("/") || /^[A-Za-z]:\\/.test(target) || target.includes("\\")) {
    const candidates = [
      target,
      `${target}.ts`,
      `${target}.tsx`,
      `${target}.js`,
      `${target}.mjs`,
      `${target}.json`,
      path.join(target, "index.ts"),
      path.join(target, "index.tsx"),
      path.join(target, "index.js"),
    ];

    for (const c of candidates) {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) {
        return {
          url: pathToFileURL(c).href,
          shortCircuit: true,
        };
      }
    }
  }

  try {
    return await nextResolve(specifier, context);
  } catch (err) {
    // If a node_modules package subpath without extension failed (e.g. next/cache -> next/cache.js)
    if (!specifier.startsWith(".") && !specifier.startsWith("/") && !specifier.includes(":")) {
      const parts = specifier.split("/");
      const pkgName = parts[0].startsWith("@") ? `${parts[0]}/${parts[1]}` : parts[0];
      const subpath = parts.slice(pkgName.split("/").length).join("/");
      
      const nodeModulesPkg = path.resolve(rootDir, "node_modules", specifier);
      const pkgCandidates = [
        `${nodeModulesPkg}.js`,
        `${nodeModulesPkg}.mjs`,
        `${nodeModulesPkg}.cjs`,
        path.join(nodeModulesPkg, "index.js"),
      ];
      for (const pc of pkgCandidates) {
        if (fs.existsSync(pc) && fs.statSync(pc).isFile()) {
          return {
            url: pathToFileURL(pc).href,
            shortCircuit: true,
          };
        }
      }
    }
    throw err;
  }
}
