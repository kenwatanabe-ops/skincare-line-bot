/**
 * Product recommendations by skin type + concern + budget
 * Affiliate links are placeholders — replace with real ASP links
 */
import { SkinType } from "./diagnosis";
export interface Product {
    name: string;
    brand: string;
    price: number;
    category: string;
    description: string;
    affiliateUrl: string;
    imageUrl?: string;
}
export declare function getRecommendations(skinType: SkinType, budget: string): Product[];
