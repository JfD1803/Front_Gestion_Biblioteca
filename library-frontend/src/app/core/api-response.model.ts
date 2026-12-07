export interface ApiCollection<T> {
  data: T[];
  success?: boolean;
  count?: number;
}

export interface ApiItem<T> {
  data: T;
  success?: boolean;
  message?: string;
}

export type CollectionResponse<T> = T[] | ApiCollection<T>;
export type ItemResponse<T> = T | ApiItem<T>;

export function collectionData<T>(response: CollectionResponse<T>): T[] {
  return Array.isArray(response) ? response : response.data;
}

export function itemData<T extends object>(response: ItemResponse<T>): T {
  return 'data' in response ? response.data : response;
}
