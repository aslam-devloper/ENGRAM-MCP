import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { readdir } from 'fs/promises';
import { paths, readJSON } from '../utils/paths.js';
import { ProjectBrain } from '../types/index.js';

export function registerListProjects(server: McpServer): void {
  server.tool(
    'list_projects',
    'List all available projects in the Engram system. Use this to find which projects can be woken up or accessed.',
    {},
    async () => {
      try {
        const projectsDir = paths.projects();
        const entries = await readdir(projectsDir, { withFileTypes: true });
        
        const projects = [];
        
        for (const entry of entries) {
          if (entry.isDirectory()) {
            const projectId = entry.name;
            const brainPath = paths.brainJson(projectId);
            const brain = await readJSON<ProjectBrain>(brainPath);
            
            projects.push({
              id: projectId,
              name: brain?.projectName ?? projectId,
              description: brain?.description ?? 'No description available.',
              last_updated: brain?.updatedAt ?? 'Unknown'
            });
          }
        }
        
        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              total_projects: projects.length,
              projects: projects,
              tip: "To load a project, use wake_up({ project_id: \"<id>\" })"
            }, null, 2),
          }],
        };
      } catch (error) {
        return {
          isError: true,
          content: [{
            type: 'text' as const,
            text: `Error listing projects: ${error instanceof Error ? error.message : String(error)}`,
          }],
        };
      }
    }
  );
}
