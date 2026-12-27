// Local/private entry point. Keep both input and output outside the checkout.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { importApplicationMarkdown } from "../src/content/application-markdown";
import type { ImportSpec } from "../src/content/application-markdown";
const root=realpathSync(fileURLToPath(new URL("../",import.meta.url)));
const argv=process.argv.slice(2);
if(argv.length!==6||new Set(argv.filter(x=>x.startsWith("--"))).size!==3||!["--source","--spec","--out"].every(x=>argv.includes(x))) throw Error("Usage: tsx tools/import-application.ts --source <private.md> --spec <private.json> --out <new-private-directory>");
const argument=(name:string)=>{const value=argv[argv.indexOf(name)+1];if(!value||value.startsWith("--"))throw Error("Missing "+name);return resolve(value)};
const outside=(path:string)=>{
  let existing=path;while(!existsSync(existing)){const parent=dirname(existing);if(parent===existing)throw Error("No existing parent");existing=parent}
  const actual=resolve(realpathSync(existing),relative(existing,path)),rel=relative(root,actual);
  if(rel===""||(!rel.startsWith(".."+sep)&&rel!==".."&&!isAbsolute(rel)))throw Error("Private application files must be outside the repository");
  return actual;
};
const source=outside(argument("--source")),specPath=outside(argument("--spec")),out=outside(argument("--out"));
if(existsSync(out))throw Error("Output must be a new directory");
const raw=readFileSync(source,"utf8"),spec=JSON.parse(readFileSync(specPath,"utf8")) as ImportSpec;
const {application,audit}=importApplicationMarkdown(raw,spec);
mkdirSync(join(out,"applications"),{recursive:true});
mkdirSync(join(out,"audit"),{recursive:true});
writeFileSync(join(out,"applications",application.slug+".json"),JSON.stringify(application,null,2),{flag:"wx",encoding:"utf8"});
writeFileSync(join(out,"audit",application.slug+".json"),JSON.stringify({sourceSha256:createHash("sha256").update(raw).digest("hex"),...audit},null,2),{flag:"wx",encoding:"utf8"});
console.log(JSON.stringify({counts:audit.counts,requirements:audit.requirements.length,register:audit.register.length,normalizedLinks:audit.normalizedLinks.length}));
