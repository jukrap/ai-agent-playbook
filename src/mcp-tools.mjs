import { z } from 'zod';
import { playbookStatus, playbookSearch, playbookRead, playbookValidate, recordErrorMessage } from './records.mjs';
import { toolResult, fitsResponse, MAX_CONTENT_CHARS } from './record-paging.mjs';

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const budget = { maxChars: z.number().int().min(1).max(MAX_CONTENT_CHARS).optional(), cursor: z.string().min(1).max(2048).optional() };
const list = { ...budget, pageSize: z.number().int().min(1).max(100).optional() };
const source = { recordSource: z.string().max(70).describe('workspace (default) or repo:<registered-id>').optional() };

function shortenScan(result) {
  if (!result.scan?.complete || result.scan.largeManaged) return result;
  const { complete, unsupportedFiles, excludedDirectories, filteredFiles } = result.scan;
  return { ...result, scan: { complete, unsupportedFiles, excludedDirectories, ...(filteredFiles ? { filteredFiles } : {}) } };
}

export function registerPlaybookMcpTools(server, { target }) {
  /** @type {Array<[string, string, Record<string, z.ZodTypeAny>, (args: any) => Promise<any>]>} */
  const definitions = [
    ['aapb_status', 'Summarize records. Repeat view with cursor for details.', {
      ...list, ...source, view: z.enum(['summary', 'records', 'warnings', 'repositories']).optional()
    }, playbookStatus],
    ['aapb_search', 'Start literal search with files (default). Check line and moreLines (first/last 4 matches) via aapb_read. Use results for individual lines within a path. Repeat query, filters and view with cursor.', {
      ...budget, ...source, query: z.string().min(1).max(1000), maxResults: z.number().int().min(1).max(100).optional(), view: z.enum(['results', 'files', 'warnings']).optional(),
      scope: z.enum(['working']).describe('Only CURRENT.md, knowledge and worklogs.').optional(),
      path: z.string().min(1).max(1024).describe('Record-relative file or directory, e.g. knowledge.').optional(),
      repo: z.string().max(64).optional(), month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(), kind: z.enum(['worklog', 'knowledge', 'current', 'other']).optional()
    }, (args) => playbookSearch({ ...args, channel: 'mcp' })],
    ['aapb_read', 'Read exact text (default CURRENT.md). Continue with the same path and cursor instead of line numbers. Restart if changed.', {
      ...budget, ...source, path: z.string().min(1).max(1024).describe('Relative to the playbook folder, e.g. knowledge/decision.md.').optional(), startLine: z.number().int().min(1).max(1000000).optional(), endLine: z.number().int().min(1).max(1000000).optional()
    }, playbookRead],
    ['aapb_validate', 'Check JSON, links and ownership. Inspect scan completeness. other-issues hides managed edits on the page only. No runtime tests.', {
      hashLarge: z.boolean().describe('Hash oversized managed files only (1 MB each, 4 MB total). Text checks stay incomplete.').optional(),
      ...list, ...source, view: z.enum(['summary', 'issues', 'other-issues', 'warnings']).optional(),
      scope: z.enum(['working']).describe('Only CURRENT.md, knowledge and worklogs.').optional()
    }, playbookValidate]
  ];
  for (const [name, description, inputSchema, handler] of definitions) {
    // Reject unsupported filters instead of silently dropping a requested scope.
    server.registerTool(name, { description, inputSchema: z.object(inputSchema).strict(), annotations: READ_ONLY }, async (args) => {
      try {
        const result = shortenScan(await handler({ ...args, target }));
        if (!fitsResponse(result)) throw Object.assign(new Error('Response metadata exceeds the transport ceiling. Narrow the query.'), { code: 'aapb.response-too-large' });
        return toolResult(result);
      } catch (error) {
        return toolResult({ kind: 'aapb.error', ok: false, writes: false, code: error.code ?? 'aapb.request-failed', message: recordErrorMessage(error) });
      }
    });
  }
}
