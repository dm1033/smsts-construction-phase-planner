#!/usr/bin/env node
/**
 * Build a debug Android APK for SMSTS CDM Planner (Capacitor).
 * Requires: JDK 21+, Android SDK (or uses /workspace/.android-sdk / .jdk-21 if present).
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const jdkLocal = path.join(root, ".jdk-21");
const sdkLocal = path.join(root, ".android-sdk");

const env = { ...process.env };
if (fs.existsSync(path.join(jdkLocal, "bin", "java"))) {
  env.JAVA_HOME = jdkLocal;
  env.PATH = `${path.join(jdkLocal, "bin")}${path.delimiter}${env.PATH ?? ""}`;
}
if (fs.existsSync(sdkLocal)) {
  env.ANDROID_HOME = sdkLocal;
  env.ANDROID_SDK_ROOT = sdkLocal;
}

const localProps = path.join(root, "android", "local.properties");
if (env.ANDROID_HOME && !fs.existsSync(localProps)) {
  fs.writeFileSync(localProps, `sdk.dir=${env.ANDROID_HOME.replace(/\\/g, "/")}\n`);
}

function run(cmd, args, cwd = root) {
  console.log(`> ${cmd} ${args.join(" ")}`);
  const r = spawnSync(cmd, args, { cwd, env, stdio: "inherit", shell: false });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

run("npx", ["cap", "sync", "android"]);
const gradlew = process.platform === "win32" ? "gradlew.bat" : "./gradlew";
run(gradlew, ["assembleDebug", "--no-daemon"], path.join(root, "android"));

const apkSrc = path.join(
  root,
  "android/app/build/outputs/apk/debug/app-debug.apk",
);
const outDir = path.join(root, "releases");
fs.mkdirSync(outDir, { recursive: true });
const apkDest = path.join(outDir, "SMSTS-CDM-Planner-debug.apk");
fs.copyFileSync(apkSrc, apkDest);
const mb = (fs.statSync(apkDest).size / (1024 * 1024)).toFixed(2);
console.log(`\nAPK ready: ${apkDest} (${mb} MB)`);
console.log("Install on a device: adb install -r releases/SMSTS-CDM-Planner-debug.apk");
