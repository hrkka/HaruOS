export interface Folder {
  id: string;
  name: string;
  parentId: string | null; // null means root folder, string means subfolder
  createdAt: number;
}

export interface Note {
  id: string;
  folderId: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
  tags?: string[];
}

export type ViewFilter = 
  | { type: 'all' }
  | { type: 'pinned' }
  | { type: 'folder'; folderId: string };
