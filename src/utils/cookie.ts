/**
 * Cookie 工具函数
 * 用于读取、设置和删除 cookie
 */

interface CookieOptions {
  expires?: number | Date; // 过期时间（天数或日期对象）
  path?: string; // 路径
  domain?: string; // 域名
  secure?: boolean; // 是否只在 HTTPS 下传输
  sameSite?: 'strict' | 'lax' | 'none'; // SameSite 属性
}

/**
 * 获取 cookie 值
 * @param name cookie 名称
 * @returns cookie 值，如果不存在则返回 null
 */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const nameEQ = name + '=';
  const cookies = document.cookie.split(';');

  for (let i = 0; i < cookies.length; i++) {
    let cookie = cookies[i];
    while (cookie.charAt(0) === ' ') {
      cookie = cookie.substring(1, cookie.length);
    }
    if (cookie.indexOf(nameEQ) === 0) {
      return decodeURIComponent(cookie.substring(nameEQ.length, cookie.length));
    }
  }

  return null;
}

/**
 * 设置 cookie
 * @param name cookie 名称
 * @param value cookie 值
 * @param options cookie 选项
 */
export function setCookie(
  name: string,
  value: string,
  options: CookieOptions = {}
): void {
  if (typeof document === 'undefined') {
    return;
  }

  let cookieString = `${name}=${encodeURIComponent(value)}`;

  // 设置过期时间
  if (options.expires) {
    if (typeof options.expires === 'number') {
      const date = new Date();
      date.setTime(date.getTime() + options.expires * 24 * 60 * 60 * 1000);
      cookieString += `; expires=${date.toUTCString()}`;
    } else {
      cookieString += `; expires=${options.expires.toUTCString()}`;
    }
  }

  // 设置路径
  if (options.path) {
    cookieString += `; path=${options.path}`;
  } else {
    cookieString += '; path=/';
  }

  // 设置域名
  if (options.domain) {
    cookieString += `; domain=${options.domain}`;
  }

  // 设置 Secure
  if (options.secure) {
    cookieString += '; secure';
  }

  // 设置 SameSite
  if (options.sameSite) {
    cookieString += `; sameSite=${options.sameSite}`;
  }

  document.cookie = cookieString;
}

/**
 * 删除 cookie
 * @param name cookie 名称
 * @param options cookie 选项（用于匹配设置时的路径和域名）
 */
export function removeCookie(
  name: string,
  options: Omit<CookieOptions, 'expires' | 'secure'> = {}
): void {
  if (typeof document === 'undefined') {
    return;
  }

  // 通过设置过期时间为过去来删除 cookie
  setCookie(name, '', {
    ...options,
    expires: -1
  });
}
