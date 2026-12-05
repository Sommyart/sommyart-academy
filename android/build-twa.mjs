// Generates the Android (Trusted Web Activity) project for Sommyart Academy from the live site's web manifest.
import { TwaManifest, TwaGenerator, ConsoleLog } from '@bubblewrap/core';
const [, , outDir, versionCode] = process.argv;
const m = await TwaManifest.fromWebManifest('https://www.sommyartacademy.site/manifest.webmanifest');
m.packageId = 'site.sommyartacademy.app';
m.host = 'www.sommyartacademy.site';
m.name = 'Sommyart Academy'; m.launcherName = 'Sommyart';
m.startUrl = '/student';
m.enableNotifications = true;
m.fallbackType = 'customtabs';
m.appVersionCode = Number(versionCode) || 1; m.appVersionName = `1.0.${m.appVersionCode}`;
m.signingKey = { path: process.env.KEYSTORE_PATH, alias: 'sommyart' };
m.generatorApp = 'sommyart-ci';
await new TwaGenerator().createTwaProject(outDir, m, new ConsoleLog('twa'));
await m.saveToFile(`${outDir}/twa-manifest.json`);
console.log('TWA project ready in', outDir);
