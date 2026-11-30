import type { Project } from './types';

const KEY = 'nexura_projects';

function uid(): string {
  return 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as Project[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveAll(projects: Project[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(projects));
  } catch (e) {
    console.warn('Failed to save projects', e);
  }
}

export function createProject(
  partial: Partial<Omit<Project, 'id' | 'createdAt' | 'updatedAt'>>
): Project {
  const projects = loadProjects();
  const now = Date.now();
  const project: Project = {
    id: uid(),
    name: partial.name || 'Untitled design',
    category: partial.category || 'custom',
    width: partial.width || 1080,
    height: partial.height || 1080,
    thumbnail: partial.thumbnail ?? null,
    canvasData: partial.canvasData ?? null,
    createdAt: now,
    updatedAt: now,
  };
  projects.unshift(project);
  saveAll(projects);
  return project;
}

export function updateProject(id: string, patch: Partial<Project>): Project | null {
  const projects = loadProjects();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  projects[idx] = { ...projects[idx], ...patch, updatedAt: Date.now() };
  saveAll(projects);
  return projects[idx];
}

export function deleteProject(id: string) {
  const projects = loadProjects().filter((p) => p.id !== id);
  saveAll(projects);
}

export function duplicateProject(id: string): Project | null {
  const projects = loadProjects();
  const src = projects.find((p) => p.id === id);
  if (!src) return null;
  const now = Date.now();
  const copy: Project = {
    ...src,
    id: uid(),
    name: src.name + ' copy',
    createdAt: now,
    updatedAt: now,
  };
  projects.unshift(copy);
  saveAll(projects);
  return copy;
}

export function getProject(id: string): Project | null {
  return loadProjects().find((p) => p.id === id) || null;
}
