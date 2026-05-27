import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { listCheckpoints } from '../store/checkpoints.js';

export function registerListCheckpoints(server: McpServer): void {
  server.tool(
    'list_checkpoints',
    'List all available checkpoints for a project. Use this to see the history of progress and milestones.',
    {
      project_id: z.string().default('default'),
    },
    async ({ project_id }) => {
      try {
        const checkpoints = await listCheckpoints(project_id);
        
        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              project_id,
              total_checkpoints: checkpoints.length,
              checkpoints: checkpoints.map(c => ({
                name: c.name,
                what: c.what,
                createdAt: c.createdAt
              })),
              tip: checkpoints.length === 0 
                ? "No checkpoints found. Save one with save_checkpoint()."
                : "To load a specific checkpoint, use wake_up({ project_id, checkpoint_name })"
            }, null, 2),
          }],
        };
      } catch (error) {
        return {
          isError: true,
          content: [{
            type: 'text' as const,
            text: `Error listing checkpoints: ${error instanceof Error ? error.message : String(error)}`,
          }],
        };
      }
    }
  );
}
