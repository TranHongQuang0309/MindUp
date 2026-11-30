import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const specPath = resolve(process.cwd(), '../docs/openapi.yaml');
const source = readFileSync(specPath, 'utf8');
const operations = new Set();
const operationIds = new Set();
let currentPath = null;

for (const line of source.split(/\r?\n/)) {
    const pathMatch = line.match(/^  (\/[^:]+):\s*$/);

    if (pathMatch) {
        currentPath = pathMatch[1];
        continue;
    }

    const methodMatch = line.match(/^    (get|post|put|patch|delete):\s*$/i);

    if (currentPath && methodMatch) {
        operations.add(`${methodMatch[1].toUpperCase()} ${currentPath}`);
    }

    const operationIdMatch = line.match(/^      operationId:\s*(\S+)\s*$/);

    if (operationIdMatch) {
        if (operationIds.has(operationIdMatch[1])) {
            throw new Error(`Duplicate operationId: ${operationIdMatch[1]}`);
        }

        operationIds.add(operationIdMatch[1]);
    }
}

const routeJson = execFileSync(
    'php',
    ['artisan', 'route:list', '--path=api/v1', '--json'],
    { encoding: 'utf8' },
);
const routes = JSON.parse(routeJson);
const expected = new Set();

for (const route of routes) {
    for (const method of route.method.split('|')) {
        if (method === 'HEAD') {
            continue;
        }

        expected.add(`${method} /${route.uri}`);
    }
}

const documentedApi = new Set(
    [...operations].filter((operation) => operation.includes(' /api/v1/')),
);
const missing = [...expected].filter((operation) => !documentedApi.has(operation));
const stale = [...documentedApi].filter((operation) => !expected.has(operation));

if (missing.length || stale.length) {
    const details = [
        missing.length ? `Missing from OpenAPI:\n- ${missing.join('\n- ')}` : '',
        stale.length ? `Not registered by Laravel:\n- ${stale.join('\n- ')}` : '',
    ].filter(Boolean).join('\n');

    throw new Error(details);
}

if (operationIds.size !== operations.size) {
    throw new Error(
        `Expected one operationId per operation: ${operationIds.size}/${operations.size}`,
    );
}

console.log(
    `OpenAPI route coverage passed: ${expected.size} Laravel API operations, `
    + `${operations.size} documented operations (including Sanctum CSRF).`,
);
