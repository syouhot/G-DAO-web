import { useState, useEffect } from 'react';

/**
 * 监听视口高度变化的hook
 * 用于处理移动端键盘弹出时的布局调整
 */
export const useViewportHeight = () => {
  const [viewportHeight, setViewportHeight] = useState(() => {
    // 初始值使用window.innerHeight，确保在客户端渲染时可用
    return typeof window !== 'undefined' ? window.innerHeight : 0;
  });
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    // 确保在客户端环境下运行
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      const currentHeight = window.innerHeight;
      const screenHeight = window.screen?.height || currentHeight;
      
      // 检测键盘是否弹出（高度变化超过150px）
      const heightDiff = screenHeight - currentHeight;
      const keyboardDetected = heightDiff > 150;
      
      setViewportHeight(currentHeight);
      setIsKeyboardOpen(keyboardDetected);
    };

    // 初始化
    handleResize();

    // 监听视口高度变化
    window.addEventListener('resize', handleResize);
    
    // 监听视觉视口变化（针对iOS Safari）
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }

    // 监听焦点事件，用于检测输入框聚焦
    const handleFocus = () => {
      setTimeout(handleResize, 100);
    };
    
    document.addEventListener('focusin', handleFocus);
    document.addEventListener('focusout', handleFocus);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
      }
      document.removeEventListener('focusin', handleFocus);
      document.removeEventListener('focusout', handleFocus);
    };
  }, []);

  return { viewportHeight, isKeyboardOpen };
};