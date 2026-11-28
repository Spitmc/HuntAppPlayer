/**
 * List of resources as returned by API Platform.
 */
export interface Collection<T> {
  "@id": string;
  "@type": "Collection";
  member: T[];
  totalItems: number;
  view?: {
    "@id": string;
    "@type": "PartialCollectionView";
    next?: string;
  };
}
