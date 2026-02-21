import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT_DIR = path.resolve(process.cwd(), "src");
const ALLOWED_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);

function walkFiles(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(entryPath));
      continue;
    }

    const extension = path.extname(entry.name).toLowerCase();
    if (ALLOWED_EXTENSIONS.has(extension)) {
      files.push(entryPath);
    }
  }

  return files;
}

function getScriptKind(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".tsx") {
    return ts.ScriptKind.TSX;
  }
  if (ext === ".ts") {
    return ts.ScriptKind.TS;
  }
  if (ext === ".jsx") {
    return ts.ScriptKind.JSX;
  }
  return ts.ScriptKind.JS;
}

function hasModifier(node, kind) {
  return Boolean(node.modifiers?.some((modifier) => modifier.kind === kind));
}

function hasUseServerDirective(sourceFile) {
  return sourceFile.statements.some(
    (statement) =>
      ts.isExpressionStatement(statement) &&
      ts.isStringLiteral(statement.expression) &&
      statement.expression.text === "use server",
  );
}

function getLineNumber(sourceFile, node) {
  return sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
}

function getSnippet(sourceFile, node) {
  const fullText = sourceFile.getFullText();
  const text = fullText.slice(node.getStart(sourceFile), node.getEnd());
  return text.split(/\r?\n/u)[0].trim();
}

function getInvalidExportReason(statement) {
  if (ts.isExportDeclaration(statement) || ts.isExportAssignment(statement)) {
    return "re-export/default export is not allowed in a `use server` file";
  }

  if (!hasModifier(statement, ts.SyntaxKind.ExportKeyword)) {
    return null;
  }

  if (ts.isFunctionDeclaration(statement)) {
    if (hasModifier(statement, ts.SyntaxKind.DefaultKeyword)) {
      return "default export is not allowed in a `use server` file";
    }
    if (!hasModifier(statement, ts.SyntaxKind.AsyncKeyword)) {
      return "exported function must be async in a `use server` file";
    }
    return null;
  }

  return "only `export async function ...` is allowed in a `use server` file";
}

function main() {
  if (!fs.existsSync(ROOT_DIR)) {
    console.error(`[check:use-server] Source directory not found: ${ROOT_DIR}`);
    process.exit(1);
  }

  const sourceFiles = walkFiles(ROOT_DIR);
  const violations = [];
  const parseErrors = [];

  for (const filePath of sourceFiles) {
    const raw = fs.readFileSync(filePath, "utf8");
    const sourceFile = ts.createSourceFile(
      filePath,
      raw,
      ts.ScriptTarget.Latest,
      true,
      getScriptKind(filePath),
    );

    if (sourceFile.parseDiagnostics.length > 0) {
      parseErrors.push(path.relative(process.cwd(), filePath));
      continue;
    }

    if (!hasUseServerDirective(sourceFile)) {
      continue;
    }

    for (const statement of sourceFile.statements) {
      const reason = getInvalidExportReason(statement);
      if (!reason) {
        continue;
      }

      violations.push({
        file: path.relative(process.cwd(), filePath),
        line: getLineNumber(sourceFile, statement),
        snippet: getSnippet(sourceFile, statement),
        reason,
      });
    }
  }

  if (parseErrors.length > 0) {
    console.error("[check:use-server] Failed to parse one or more source files:");
    for (const file of parseErrors) {
      console.error(`- ${file}`);
    }
    process.exit(1);
  }

  if (violations.length === 0) {
    console.log("[check:use-server] OK");
    return;
  }

  console.error(
    "[check:use-server] Invalid exports detected in files containing `use server`:",
  );
  for (const violation of violations) {
    console.error(
      `- ${violation.file}:${violation.line} -> ${violation.reason}\n  ${violation.snippet}`,
    );
  }
  process.exit(1);
}

main();
