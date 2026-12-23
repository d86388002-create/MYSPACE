import * as espree from "espree";
import globals from "globals";
import { readFileSync, readdirSync } from "node:fs";
/* js/*.js — обычные скрипты с общими глобальными именами: разбираем каждый файл и собираем объявления верхнего уровня */
const shared = {};
const names = p => !p ? [] : p.type === "Identifier" ? [p.name] : p.type === "ObjectPattern" ? p.properties.flatMap(x => names(x.value || x.argument)) : p.type === "ArrayPattern" ? p.elements.flatMap(names) : p.type === "AssignmentPattern" ? names(p.left) : [];
for (const f of readdirSync(new URL("./js/", import.meta.url)))
  for (const n of espree.parse(readFileSync(new URL("./js/" + f, import.meta.url), "utf8"), { ecmaVersion: "latest" }).body)
    for (const id of n.type === "VariableDeclaration" ? n.declarations.flatMap(x => names(x.id)) : n.id ? [n.id.name] : []) {
      if (shared[id]) throw new Error(`js/${f}: имя ${id} уже занято в другом файле`);
      shared[id] = "writable";
    }
const rules = {
  "no-undef": "error", "no-dupe-keys": "error", "no-dupe-args": "error", "no-unreachable": "error", "no-const-assign": "error",
  "no-func-assign": "error", "no-duplicate-case": "error", "no-self-assign": "error", "valid-typeof": "error", "use-isnan": "error",
  "no-eval": "error", "no-implied-eval": "error", "no-new-func": "error", "no-script-url": "error",
};
export default [
  { ignores: ["node_modules/", "supabase/"] },
  { files: ["js/*.js"], languageOptions: { sourceType: "script", globals: { ...globals.browser, ...shared } }, rules: { ...rules, "no-redeclare": ["error", { builtinGlobals: false }] } },
  { files: ["sw.js"], languageOptions: { sourceType: "script", globals: globals.serviceworker }, rules },
  { files: ["worker/*.js"], languageOptions: { sourceType: "module", globals: { ...globals.worker } }, rules },
  { files: ["**/*.mjs"], languageOptions: { sourceType: "module", globals: globals.node }, rules: { ...rules, "no-script-url": "off" } },
  { files: ["**/*.cjs"], languageOptions: { sourceType: "commonjs", globals: globals.node }, rules: { ...rules, "no-eval": "off" } },
];
