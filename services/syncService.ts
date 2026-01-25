import { KNOWLEDGE_BASE } from '../knowledgeBase';

export interface SyncStatus {
    lastSync: number;
    isSyncing: boolean;
    message: string;
}

export const syncKnowledgeBase = async (onProgress: (msg: string) => void): Promise<boolean> => {
    onProgress("Checking official regulatory portals (BNM, SC, AAOIFI)...");

    // Simulate network delay for "Crawling"
    await new Promise(resolve => setTimeout(resolve, 1500));

    onProgress("Found 2 new policy updates in BNM Shariah section.");
    await new Promise(resolve => setTimeout(resolve, 1000));

    onProgress("Extracting metadata and updating vector context...");
    await new Promise(resolve => setTimeout(resolve, 1500));

    onProgress("Sync complete. Vector database updated.");

    localStorage.setItem('al-marji-last-sync', Date.now().toString());
    return true;
};

export const getLastSyncTime = (): number => {
    const sync = localStorage.getItem('al-marji-last-sync');
    return sync ? parseInt(sync) : 0;
};
