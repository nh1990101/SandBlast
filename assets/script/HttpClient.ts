import { Plat, Platform } from "./Platform";

interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  data?: any;
}

export class HttpClient {
  /**
   * GET 请求
   * @param url 请求地址
   * @param options 请求选项，包含 headers 和 params
   * @returns 返回 Promise 包含响应数据
   */
  static async get(url: string, options: RequestOptions = {}): Promise<any> {
    const { headers = {}, params = {} } = options;
    if (Platform.platform != Plat.LOCAL&&!Platform.isIOSTopOn()) {
      return new Promise((resolve, reject) => {
        wx.request({
          // method: "POST",
          url: url, //仅为示例，并非真实的接口地址
          data: options.params,
          header: {
            'content-type': 'application/json' // 默认值
          },
          success(res) {
            resolve(res.data)
          },
        }
        )

      }
      )
    }

    // 构建查询字符串
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');

    const requestUrl = queryString ? `${url}?${queryString}` : url;

    try {
      const response = await fetch(requestUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return  response.json();
    } catch (error) {
      console.error('GET request failed:', error);
      throw error;
    }
  }

  /**
   * POST 请求
   * @param url 请求地址
   * @param options 请求选项，包含 headers 和 data
   * @returns 返回 Promise 包含响应数据
   */
  static async post<T = any>(url: string, options: RequestOptions = {}): Promise<T> {
    const { headers = {}, data = {} } = options;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json() as T;
    } catch (error) {
      console.error('POST request failed:', error);
      throw error;
    }
  }
}

// // 使用示例
// interface User {
//   id: number;
//   name: string;
//   email: string;
// }

// // GET 请求示例
// async function fetchUser() {
//   try {
//     const user = await HttpClient.get<User>('https://api.example.com/users/1', {
//       params: { fields: 'name,email' }
//     });
//     console.log('User:', user);
//   } catch (error) {
//     console.error('Failed to fetch user:', error);
//   }
// }

// // POST 请求示例
// async function createUser() {
//   try {
//     const newUser = await HttpClient.post<User>('https://api.example.com/users', {
//       data: { name: 'John Doe', email: 'john@example.com' }
//     });
//     console.log('Created user:', newUser);
//   } catch (error) {
//     console.error('Failed to create user:', error);
//   }
// }

// fetchUser();
// createUser();