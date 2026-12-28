export interface PublishResult {
  success: boolean;
  url?: string;
  id?: string | number;
  error?: string;
}

export interface Post {
  title: string;
  content: string;
  slug: string;
  excerpt?: string;
}
