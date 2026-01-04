export type Product = {
  id: number;
  title: string;
  reviews: number;
  price: number;
  imgs?: {
    thumbnails: string[];
    previews: string[];
  };
  // New fields from DB
  discountedPrice?: number;
  rating?: number;
  ratingCount?: number;
  categoryid: number | null;
  subcategoryid: number | null;
  createdat?: Date;
  updatedat?: Date;
};