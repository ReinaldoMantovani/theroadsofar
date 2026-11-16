// Formatos devolvidos pela API NestJS (theroadsofar/backend)

export interface NestArticle {
  id: string | number;
  slug: string;
  title: string;
  excerpt: string | null;
  contentHtml: string;
  coverUrl: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  publishedAt: string | null;
  tags: string[];
  categories: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  viewCount: number;
  likeCount: number;
  shareCount: number;
  commentCount: number;
  readTimeMinutes: number;
  createdAt: string;
  updatedAt: string;
  authorName?: string;
  authorAvatarUrl?: string | null;
  featured?: boolean;
  purchaseUrl?: string | null;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export interface NestComment {
  id: string | number;
  articleId: string | number;
  authorId: string | number | null;
  authorName: string;
  authorAvatarUrl: string | null;
  content: string;
  likeCount?: number;
  createdAt: string;
}

/** Mesmo formato de comentário usado pelos componentes do layout */
export interface CommentDto {
  id: string;
  userId: string;
  userName: string;
  userAvatarUrl?: string | null;
  text: string;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

export interface MeResponse {
  id: string | number;
  email: string;
  roles: string[];
  createdAt?: string;
  displayName: string;
  avatarUrl: string | null;
  bio?: string | null;
}

export type ProfileResponse = MeResponse;

export interface UpdateProfileRequest {
  displayName?: string;
  bio?: string | null;
}
