/**
 * Portable replacement for `bash scripts/build-verified.sh`.
 *
 * The original wrapper is Linux-only: it needs GNU `timeout`, and on Windows npm
 * runs scripts through cmd.exe, where `bash` is not on PATH. Both make
 * `npm run build` impossible on a normal Mac or Windows machine.
 *
 * This does exactly what the shell version does — prepare the project-local
 * writable runtime, run a bounded `vinext build`, then validate the artifact —
 * using only Node. `npm run build:sites` still runs the original shell path.
 */
import { spawn } from "node:child_process";
import { mkdirSync, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const runtimeRoot = process.env.SITES_RUNTIME_ROOT ?? join(projectRoot, ".sites-runtime");

const BUILD_TIMEOUT_MS = Number(process.env.SITES_BUILD_TIMEOUT_MS ?? 3 * 60 * 1000);
const KILL_AFTER_MS = Number(process.env.SITES_BUILD_KILL_AFTER_MS ?? 10 * 1000);

// Mirrors scripts/sites-env.sh so the build behaves the same on the Sites
// builder, where the real HOME and npm cache are not writable.
function prepareEnvironment() {
  const home = join(runtimeRoot, "home");
  const npmCache = join(runtimeRoot, "npm-cache");
  const xdgConfig = join(runtimeRoot, "xdg-config");
  const tmp = join(runtimeRoot, "tmp");
  const wranglerLogs = join(runtimeRoot, "wrangler", "logs");

  for (const dir of [home, npmCache, xdgConfig, tmp, wranglerLogs]) {
    mkdirSync(dir, { recursive: true });
  }

  return {
    ...process.env,
    SITES_ENV_READY: "1",
    SITES_PROJECT_ROOT: projectRoot,
    HOME: home,
    XDG_CONFIG_HOME: xdgConfig,
    TMPDIR: tmp,
    WRANGLER_WRITE_LOGS: "false",
    WRANGLER_LOG_PATH: wranglerLogs,
    MINIFLARE_REGISTRY_PATH: join(runtimeRoot, "wrangler", "registry"),
    npm_config_cache: npmCache,
  };
}

function runBoundedBuild(env) {
  return new Promise((resolvePromise, reject) => {
    const binary = join(
      projectRoot,
      "node_modules",
      ".bin",
      process.platform === "win32" ? "vinext.cmd" : "vinext",
    );

    if (!existsSync(binary)) {
      reject(
        new Error(
          "vinext is unavailable. Run npm install and wait for it to finish before building.",
        ),
      );
      return;
    }

    console.log("Running bounded vinext build...");
    const child = spawn(binary, ["build"], {
      cwd: projectRoot,
      env,
      stdio: "inherit",
      // .cmd shims on Windows are batch files and need a shell to launch.
      shell: process.platform === "win32",
    });

    let killTimer;
    const timer = setTimeout(() => {
      console.error(`\nBuild exceeded ${BUILD_TIMEOUT_MS}ms — terminating.`);
      child.kill("SIGTERM");
      killTimer = setTimeout(() => child.kill("SIGKILL"), KILL_AFTER_MS);
    }, BUILD_TIMEOUT_MS);

    child.on("error", (error) => {
      clearTimeout(timer);
      clearTimeout(killTimer);
      reject(error);
    });

    child.on("exit", (code, signal) => {
      clearTimeout(timer);
      clearTimeout(killTimer);
      if (code === 0) {
        resolvePromise();
      } else {
        reject(new Error(`vinext build failed (${signal ? `signal ${signal}` : `exit ${code}`})`));
      }
    });
  });
}

// Same two checks as scripts/validate-artifact.sh.
async function validateArtifact() {
  const worker = join(projectRoot, "dist", "server", "index.js");
  const hosting = join(projectRoot, "dist", ".openai", "hosting.json");

  if (!existsSync(worker)) {
    throw new Error("Missing Sites Worker entry: dist/server/index.js");
  }
  if (!existsSync(hosting)) {
    throw new Error("Missing packaged Sites manifest: dist/.openai/hosting.json");
  }

  JSON.parse(await readFile(hosting, "utf8"));

  const workerUrl = pathToFileURL(worker);
  workerUrl.searchParams.set("sites-validation", `${process.pid}-${Date.now()}`);
  const workerModule = await import(workerUrl.href);
  if (!workerModule.default || typeof workerModule.default.fetch !== "function") {
    throw new Error(
      "dist/server/index.js must have an ESM default export with fetch(request, env, ctx)",
    );
  }

  console.log(
    "Validated Sites artifact: ESM Worker default.fetch and hosting manifest are present.",
  );
}

try {
  const env = prepareEnvironment();
  await runBoundedBuild(env);
  await validateArtifact();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
