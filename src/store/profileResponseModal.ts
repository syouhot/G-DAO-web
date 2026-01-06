import { ProfileResponse } from '@/service/authApi';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 合并状态和动作类型
type ProfileResponseStore = {
  profileResponse: ProfileResponse | null;
  // 获取用户信息
  getProfileResponse: () => ProfileResponse | null;
  // 设置用户信息
  setProfileResponse: (profileResponse: ProfileResponse) => void;
  // 清除用户信息（退出登录时使用）
  clear: () => void;
}

// 创建带有持久化的 profileResponse store
export const useProfileResponseStore = create<ProfileResponseStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      profileResponse: null,

      // 获取用户信息
      getProfileResponse: () => {
        return get().profileResponse;
      },

      // 设置用户信息
      setProfileResponse: (profileResponse: ProfileResponse) => {
        set({
          profileResponse,
        });
      },

      // 清除用户信息
      clear: () => {
        set({
          profileResponse: null,
        });
      },

    }),
    {
      name: 'profileResponse-storage', // 存储的 key 名称
      partialize: (state) => ({
        // 只持久化必要的字段
        profileResponse: state.profileResponse,
      }),
    }
  )
);


// ===== 对外提供的便捷方法 =====

// 获取用户信息
export const get = (): ProfileResponse | null => {
  return profileResponseStore.getState().getProfileResponse();
};

// 设置用户信息
export const set = (profileResponse: ProfileResponse): void => {
  profileResponseStore.getState().setProfileResponse(profileResponse);
};

// 清除用户信息
export const clear = (): void => {
  profileResponseStore.getState().clear();
};
