export interface Repo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
  created_at: string;
  fork: boolean;
  private: boolean;
}

interface FetchReposOptions {
  username: string;
  page?: number;
  perPage?: number;
  signal?: AbortSignal;
}

interface GitHubRepoAPI {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count?: number;
  language: string | null;
  updated_at: string;
  created_at: string;
  fork: boolean;
  private: boolean;
}

const BASE = "https://api.github.com";

export async function fetchRepos({
  username,
  page = 1,
  perPage = 10,
  signal,
}: FetchReposOptions): Promise<Repo[]> {
  if (!username) throw new Error("使用者名稱不能為空");
  
  const url = `${BASE}/users/${encodeURIComponent(
    username
  )}/repos?sort=updated&per_page=${perPage}&page=${page}`;

  try {
    const res = await fetch(url, { signal });
    
    if (!res.ok) {
      if (res.status === 404) {
        throw new Error(`找不到使用者 "${username}"`);
      } else if (res.status === 403) {
        throw new Error("API 請求次數已達上限，請稍後再試");
      } else {
        const errorText = await res.text();
        throw new Error(`GitHub API 錯誤: ${res.status} ${errorText}`);
      }
    }
    
    const data: GitHubRepoAPI[] = await res.json();
    return data.map((repo): Repo => ({
      id: repo.id,
      name: repo.name,
      description: repo.description,
      html_url: repo.html_url,
      stargazers_count: repo.stargazers_count || 0,
      language: repo.language,
      updated_at: repo.updated_at,
      created_at: repo.created_at,
      fork: repo.fork,
      private: repo.private,
    }));
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("網路連線錯誤，請檢查網路設定");
  }
}