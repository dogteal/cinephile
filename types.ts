export interface Message {
  id: number;
  role: 'user' | 'model';
  content: string;
}