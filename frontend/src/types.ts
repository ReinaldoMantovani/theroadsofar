export type Category = 'Contos' | 'Lendas Urbanas' | 'Cinema' | 'Relatos Reais' | 'Análises' | 'Livros';
export type PostStatus = 'publicado' | 'rascunho' | 'arquivado';
export type Tone = 'psicológico' | 'pesadelo' | 'visceral' | 'fantasmagórico' | 'misterioso';
export type ClassificationLevel = 'publico' | 'restrito' | 'confidencial' | 'oculto';

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatarUrl?: string;
  text: string;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
}

export interface ContentBlock {
  id: string;
  type: 'text' | 'subtitle' | 'image' | 'ad' | 'affiliate';
  value: string;
}

export interface DossierAttachment {
  label: string;
  url: string;
  kind?: string;
}

export interface TimelineEntry {
  period: string;
  title: string;
  description: string;
}

export interface EvidenceItem {
  label: string;
  description: string;
  type?: string;
  sourceUrl?: string;
  referenceUrl?: string;
  id?: string;
  x?: number;
  y?: number;
  imageUrl?: string;
  audioUrl?: string;
  videoUrl?: string;
  youtubeUrl?: string;
  audioOnly?: boolean;
  corruptedMessage?: string;
  /** Cartões conectados por fios vermelhos — IDs persistidos no dossiê. */
  linkedEvidenceIds?: string[];
  /** Aparência física: foto, documento, postit, recorte ou mapa. */
  paperStyle?: string;
  rotation?: number;
  date?: string;
}

export interface ConnectionItem {
  articleId?: number;
  slug?: string;
  title: string;
  relation?: string;
  reason?: string;
}

export interface ReaderAccessSummary {
  classificationLevel: ClassificationLevel;
  label: string;
  restricted: boolean;
}

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  blocks: ContentBlock[];
  coverImage: string;
  category: Category;
  status: PostStatus;
  authorName: string;
  createdAt: string;
  updatedAt?: string;
  readTime: number;
  featured: boolean;
  views: number;
  shares: number;
  tone: Tone;
  tags: string[];
  /** Todas as categorias do artigo (a primeira define o menu) */
  categories: string[];
  /** Análise/dica de livro: tem botão Comprar e não aparece no mapa */
  isBook: boolean;
  /** Total de favoritos (o estado "favoritado por mim" fica no SiteContext) */
  likes: string[];
  comments: Comment[];
  buyUrl?: string;
  classificationLevel: ClassificationLevel;
  dossierSummary?: string;
  censoredSegments: string[];
  attachments: DossierAttachment[];
  timeline: TimelineEntry[];
  evidences: EvidenceItem[];
  occultConnections: ConnectionItem[];
  locationName?: string;
  latitude?: number;
  longitude?: number;
  phenomenonType?: string;
  entityName?: string;
  inspirations: string[];
  ambientAudioUrl?: string;
  readerAccess?: ReaderAccessSummary;
  relatedArticles: ConnectionItem[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'USER';
  avatar?: string;
  createdAt?: string;
  reputationPoints?: number;
  readerRank?: string;
}

export interface MapCasePoint {
  articleId: number;
  slug: string;
  title: string;
  locationName: string;
  latitude?: number;
  longitude?: number;
  phenomenonType?: string;
  classificationLevel: ClassificationLevel;
  category: string;
  coverImageUrl?: string | null;
  subtitle?: string | null;
  dossierSummary?: string | null;
  evidenceCount?: number;
  timelineCount?: number;
}

export interface ReaderReport {
  id?: number;
  title: string;
  summary?: string;
  narrative: string;
  locationName?: string;
  region?: string;
  phenomenonType?: string;
  status?: string;
  anonymousReport?: boolean;
  reporterUserId?: number | null;
  createdAt?: string;
  updatedAt?: string;
}
