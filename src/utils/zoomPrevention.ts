// 防止缩放的工具函数

// 禁用双指缩放
export const disablePinchZoom = () => {
  let lastTouchEnd = 0;
  
  document.addEventListener('touchend', (event) => {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
      event.preventDefault();
    }
    lastTouchEnd = now;
  }, false);
  
  // 禁用双指缩放
  document.addEventListener('gesturestart', (event) => {
    event.preventDefault();
  });
  
  document.addEventListener('gesturechange', (event) => {
    event.preventDefault();
  });
  
  document.addEventListener('gestureend', (event) => {
    event.preventDefault();
  });
};

// 禁用键盘缩放
export const disableKeyboardZoom = () => {
  document.addEventListener('keydown', (event) => {
    // 禁用 Ctrl/Cmd + 加号/减号 缩放
    if ((event.ctrlKey || event.metaKey) && (event.key === '+' || event.key === '-' || event.key === '=')) {
      event.preventDefault();
    }
    
    // 禁用 Ctrl/Cmd + 0 重置缩放
    if ((event.ctrlKey || event.metaKey) && event.key === '0') {
      event.preventDefault();
    }
    
    // 禁用 Ctrl/Cmd + 鼠标滚轮缩放
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
    }
  });
  
  // 禁用鼠标滚轮缩放
  document.addEventListener('wheel', (event) => {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
    }
  }, { passive: false });
};

// 设置视口缩放
export const setViewportScale = () => {
  // 强制设置视口缩放为1.0
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport) {
    viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover');
  }
  
  // 监听视口变化
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      if (window.visualViewport && window.visualViewport.scale !== 1) {
        // 如果检测到缩放，强制重置
        const viewport = document.querySelector('meta[name="viewport"]');
        if (viewport) {
          viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover');
        }
      }
    });
  }
};

// 初始化所有防缩放功能
export const initZoomPrevention = () => {
  disablePinchZoom();
  disableKeyboardZoom();
  setViewportScale();
  
  // 在页面加载完成后再次确保设置
  window.addEventListener('load', () => {
    setViewportScale();
  });
  
  // 在页面获得焦点时检查
  window.addEventListener('focus', () => {
    setViewportScale();
  });
  
  // 在页面可见性变化时检查
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      setViewportScale();
    }
  });
};

// 导出默认函数
export default initZoomPrevention;
