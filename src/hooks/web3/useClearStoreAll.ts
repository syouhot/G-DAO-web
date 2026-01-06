import { useProfileResponseStore } from '@/store';


export const useClearStoreAll = () => { 

    const clearStoreAll = () => {
        useProfileResponseStore.getState().clear();
    }
    return {
        clearStoreAll: clearStoreAll,
    }
}